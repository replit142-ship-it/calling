import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const owner = process.env.GITHUB_REPO_OWNER || "replit142-ship-it";
const repo = process.env.GITHUB_REPO_NAME || "calling";
const branch = process.env.GITHUB_BRANCH || "main";
const apiBase = `https://api.github.com/repos/${owner}/${repo}`;
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const message = args.filter((arg) => arg !== "--dry-run").join(" ").trim() || "Sync project from Replit";

const ignoredDirectories = new Set([".git", ".cache", ".local", ".agents", ".upm", "node_modules", "dist"]);
const ignoredFiles = new Set([".env", ".env.local", ".env.development", ".env.production"]);

function relativeFilePath(filePath) {
  return path.relative(root, filePath).split(path.sep).join("/");
}

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    if (entry.isFile() && ignoredFiles.has(entry.name)) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectFiles(absolutePath));
    } else if (entry.isFile()) {
      files.push(absolutePath);
    }
  }
  return files;
}

function headers(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function githubRequest(token, endpoint, options = {}) {
  const response = await fetch(`${apiBase}${endpoint}`, {
    ...options,
    headers: { ...headers(token), ...(options.headers || {}) },
  });
  const text = await response.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { message: text };
  }
  if (!response.ok) {
    const detail = body.message || `HTTP ${response.status}`;
    const error = new Error();
    if (response.status === 401 || response.status === 403) {
      error.message = `GitHub a respins ${response.status}: ${detail}. Verifică tokenul și permisiunea Contents: Read and write.`;
      error.status = response.status;
      throw error;
    }
    error.message = `GitHub a respins ${response.status}: ${detail}`;
    error.status = response.status;
    throw error;
  }
  return body;
}

async function getRemoteTree(token, treeSha) {
  const tree = await githubRequest(token, `/git/trees/${treeSha}?recursive=1`);
  return (tree.tree || []).filter((item) => item.type === "blob").map((item) => item.path);
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("Lipsește secretul GITHUB_TOKEN. Adaugă-l în Replit Secrets înainte de sincronizare.");
  }

  const files = (await collectFiles(root)).sort();
  const filePaths = files.map(relativeFilePath);
  console.log(`Repository: ${owner}/${repo}@${branch}`);
  console.log(`Fișiere incluse: ${filePaths.length}`);
  console.log(`Commit: ${message}`);

  if (dryRun) {
    console.log("Dry-run: nu se creează commit și nu se modifică repository-ul.");
    for (const filePath of filePaths) console.log(`  - ${filePath}`);
    return;
  }

  let parentCommitSha = null;
  let parentCommit = null;
  let remotePaths = [];
  let repositoryWasEmpty = false;
  try {
    const ref = await githubRequest(token, `/git/ref/heads/${encodeURIComponent(branch)}`);
    parentCommitSha = ref.object.sha;
    parentCommit = await githubRequest(token, `/git/commits/${parentCommitSha}`);
    remotePaths = await getRemoteTree(token, parentCommit.tree.sha);
  } catch (error) {
    if (error.status === 409 && error.message.includes("empty")) {
      console.log("Repository gol detectat: creez primul commit și branch-ul main.");
      repositoryWasEmpty = true;
    } else {
      throw error;
    }
  }
  const localPathSet = new Set(filePaths);

  if (repositoryWasEmpty) {
    const bootstrapPath = filePaths[0];
    const bootstrapContent = await readFile(files[0]);
    const encodedPath = bootstrapPath.split("/").map(encodeURIComponent).join("/");
    await githubRequest(token, `/contents/${encodedPath}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `${message} (initialize repository)`,
        content: bootstrapContent.toString("base64"),
        branch,
      }),
    });
    const ref = await githubRequest(token, `/git/ref/heads/${encodeURIComponent(branch)}`);
    parentCommitSha = ref.object.sha;
    parentCommit = await githubRequest(token, `/git/commits/${parentCommitSha}`);
    remotePaths = await getRemoteTree(token, parentCommit.tree.sha);
  }

  const blobs = [];
  for (let index = 0; index < files.length; index += 1) {
    const content = await readFile(files[index]);
    const blob = await githubRequest(token, "/git/blobs", {
      method: "POST",
      body: JSON.stringify({ content: content.toString("base64"), encoding: "base64" }),
    });
    blobs.push({ path: filePaths[index], mode: "100644", type: "blob", sha: blob.sha });
  }

  for (const remotePath of remotePaths) {
    if (!localPathSet.has(remotePath)) {
      blobs.push({ path: remotePath, mode: "100644", type: "blob", sha: null });
    }
  }

  const treePayload = { tree: blobs };
  if (parentCommit?.tree?.sha) treePayload.base_tree = parentCommit.tree.sha;
  const tree = await githubRequest(token, "/git/trees", {
    method: "POST",
    body: JSON.stringify(treePayload),
  });
  const commit = await githubRequest(token, "/git/commits", {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: parentCommitSha ? [parentCommitSha] : [] }),
  });
  if (parentCommitSha) {
    await githubRequest(token, `/git/refs/heads/${encodeURIComponent(branch)}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false }),
    });
  } else {
    await githubRequest(token, "/git/refs", {
      method: "POST",
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
    });
  }

  console.log(`Sincronizare finalizată: ${commit.html_url || commit.sha}`);
}

main().catch((error) => {
  console.error(`Sincronizarea a eșuat: ${error.message}`);
  process.exitCode = 1;
});