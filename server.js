import express from "express";
import { createServer as createViteServer } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const demoAgents = [
  {
    id: "sophie",
    name: "Sophie",
    role: "Front desk receptionist",
    business: "Lumina Dental",
    status: "active",
    voice: "Warm · American",
    calls: 128,
    minutes: 342,
    color: "violet",
  },
  {
    id: "milo",
    name: "Milo",
    role: "Booking assistant",
    business: "Northstar Fitness",
    status: "draft",
    voice: "Calm · British",
    calls: 0,
    minutes: 0,
    color: "blue",
  },
];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mode: process.env.NODE_ENV === "production" ? "production" : "development" });
});

app.get("/api/github/status", (_req, res) => {
  res.json({ connected: Boolean(process.env.GITHUB_TOKEN), provider: "GitHub API" });
});

app.get("/api/agents", (_req, res) => {
  res.json({ agents: demoAgents });
});

app.post("/api/agents", (req, res) => {
  const { name, business, purpose } = req.body ?? {};
  if (!name || !business) {
    return res.status(400).json({ error: "Agent name and business name are required." });
  }
  res.status(201).json({
    agent: {
      id: `agent-${Date.now()}`,
      name,
      business,
      role: purpose || "AI receptionist",
      status: "draft",
      voice: "Not configured",
      calls: 0,
      minutes: 0,
      color: "blue",
    },
  });
});

const isProduction = process.env.NODE_ENV === "production";
if (isProduction) {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
} else {
  const vite = await createViteServer({
    server: { middlewareMode: true, host: "0.0.0.0" },
    appType: "spa",
  });
  app.use(vite.middlewares);
}

const port = Number(process.env.PORT || 5000);
app.listen(port, "0.0.0.0", () => {
  console.log(`Callflow server listening on port ${port}`);
});