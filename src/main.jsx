import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  CreditCard,
  FileText,
  GitBranch,
  Globe2,
  Headphones,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquareText,
  MoreHorizontal,
  Phone,
  PhoneCall,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import "./styles.css";

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "agents", label: "AI agents", icon: Bot, count: 2 },
  { id: "calls", label: "Call history", icon: PhoneCall },
  { id: "billing", label: "Credits & billing", icon: CreditCard },
];

const secondaryItems = [
  { id: "integrations", label: "Integrations", icon: GitBranch },
  { id: "settings", label: "Settings", icon: Settings },
];

const calls = [
  { initials: "JM", name: "Jordan Miller", detail: "Sophie · Lumina Dental", time: "Today, 10:42 AM", duration: "04:12", outcome: "Appointment booked", status: "success", color: "peach" },
  { initials: "AK", name: "Ava Khan", detail: "Sophie · Lumina Dental", time: "Today, 09:18 AM", duration: "02:38", outcome: "Information provided", status: "success", color: "mint" },
  { initials: "RB", name: "Ryan Brooks", detail: "Sophie · Lumina Dental", time: "Yesterday, 04:56 PM", duration: "01:05", outcome: "Transferred to you", status: "transfer", color: "lavender" },
  { initials: "SL", name: "Sofia Lee", detail: "Sophie · Lumina Dental", time: "Yesterday, 02:11 PM", duration: "06:44", outcome: "Appointment booked", status: "success", color: "sky" },
];

function App() {
  const [active, setActive] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState("");
  const [githubConnected, setGithubConnected] = useState(false);
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    fetch("/api/agents").then((res) => res.json()).then((data) => setAgents(data.agents ?? [])).catch(() => {});
    fetch("/api/github/status").then((res) => res.json()).then((data) => setGithubConnected(Boolean(data.connected))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const pageTitle = useMemo(() => {
    const all = [...navItems, ...secondaryItems];
    return all.find((item) => item.id === active)?.label ?? "Overview";
  }, [active]);

  const navigate = (id) => {
    setActive(id);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <div className={`mobile-overlay ${sidebarOpen ? "is-visible" : ""}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <span>callflow</span>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar">L</div>
          <div className="workspace-copy"><strong>Lumina Dental</strong><span>Personal workspace</span></div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">Workspace</div>
        <nav className="main-nav">
          {navItems.map((item) => <NavItem key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
        </nav>
        <div className="nav-label secondary-label">Manage</div>
        <nav className="main-nav">
          {secondaryItems.map((item) => <NavItem key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
        </nav>
        <div className="sidebar-bottom">
          <div className="credits-card">
            <div className="credits-card-top"><span className="credits-icon"><Zap size={15} /></span><span>Credits balance</span></div>
            <div className="credits-number">2,480 <span>credits</span></div>
            <div className="progress-track"><div className="progress-fill" /></div>
            <div className="credits-meta"><span>62% remaining</span><button onClick={() => navigate("billing")}>Add credits <ArrowUpRight size={12} /></button></div>
          </div>
          <div className="sidebar-help"><div className="help-icon"><LifeBuoy size={16} /></div><div><strong>Need a hand?</strong><span>Visit our help center</span></div><ChevronRight size={14} /></div>
          <div className="user-card"><div className="user-avatar">JD</div><div className="user-copy"><strong>Jordan Davis</strong><span>jordan@lumina.dental</span></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <button className="icon-button notification-button" onClick={() => setShowNotifications((value) => !value)} aria-label="Notifications"><Bell size={19} /><span className="notification-dot" /></button>
            {showNotifications && <div className="notification-popover"><strong>Notifications</strong><p>Your credits are in a healthy range.</p><span>2 hours ago</span></div>}
            <div className="topbar-avatar">JD</div>
          </div>
        </header>

        <div className="page-container">
          {active === "overview" && <Overview onCreate={() => setShowCreate(true)} onNavigate={navigate} agents={agents} />}
          {active === "agents" && <AgentsPage agents={agents} onCreate={() => setShowCreate(true)} onToast={setToast} />}
          {active === "calls" && <CallsPage />}
          {active === "billing" && <BillingPage onToast={setToast} />}
          {active === "integrations" && <IntegrationsPage githubConnected={githubConnected} onToast={setToast} />}
          {active === "settings" && <SettingsPage />}
        </div>
      </main>
      {showCreate && <CreateAgentModal onClose={() => setShowCreate(false)} onCreated={(agent) => { setAgents((current) => [...current, agent]); setShowCreate(false); setActive("agents"); setToast("Your new agent draft is ready to configure."); }} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span>{toast}</div>}
    </div>
  );
}

function NavItem({ item, active, onClick }) {
  const Icon = item.icon;
  return <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}><Icon size={18} strokeWidth={active ? 2.2 : 1.8} /><span>{item.label}</span>{item.count && <span className="nav-count">{item.count}</span>}</button>;
}

function Overview({ onCreate, onNavigate, agents }) {
  return <div className="dashboard">
    <section className="welcome-row">
      <div><div className="eyebrow"><span className="live-dot" /> Workspace overview</div><h1>Good morning, Jordan <span className="wave">✦</span></h1><p>Here’s what’s happening with your AI receptionists today.</p></div>
      <button className="primary-button" onClick={onCreate}><Plus size={17} /> Create an agent</button>
    </section>
    <div className="notice-banner"><div className="notice-symbol"><Sparkles size={17} /></div><div><strong>Your AI receptionist is ready to help.</strong><span>Connect a phone number to start handling customer calls.</span></div><button onClick={() => onNavigate("integrations")}>Set up calling <ArrowUpRight size={14} /></button><button className="dismiss-button"><X size={15} /></button></div>
    <section className="metrics-grid">
      <MetricCard icon={Zap} label="Credits balance" value="2,480" suffix="credits" detail="+12.5% vs last month" trend="up" accent="violet" />
      <MetricCard icon={PhoneCall} label="Total calls" value="128" suffix="calls" detail="+18.2% vs last month" trend="up" accent="blue" />
      <MetricCard icon={Clock3} label="Minutes used" value="342" suffix="min" detail="68% of monthly limit" trend="neutral" accent="peach" />
      <MetricCard icon={BarChart3} label="Est. savings" value="$412" suffix="this month" detail="+24.6% vs last month" trend="up" accent="mint" />
    </section>
    <section className="content-grid">
      <div className="panel usage-panel">
        <div className="panel-heading"><div><h2>Usage overview</h2><p>Minutes handled by your agents</p></div><button className="select-button">Last 30 days <ChevronDown size={14} /></button></div>
        <div className="chart-legend"><span><i className="legend-dot violet-dot" /> This month <strong>342 min</strong></span><span><i className="legend-dot gray-dot" /> Previous month <strong>284 min</strong></span></div>
        <UsageChart />
      </div>
      <div className="panel agent-panel">
        <div className="panel-heading"><div><h2>Active agents</h2><p>Working around the clock</p></div><button className="text-button" onClick={() => onNavigate("agents")}>View all <ArrowUpRight size={14} /></button></div>
        <div className="agent-list">
          {(agents.length ? agents : [{ id: "sophie", name: "Sophie", role: "Front desk receptionist", business: "Lumina Dental", status: "active", voice: "Warm · American", color: "violet" }]).map((agent) => <AgentRow key={agent.id} agent={agent} />)}
        </div>
        <button className="add-agent-row" onClick={onCreate}><span><Plus size={16} /></span> Add another agent <ArrowUpRight size={14} /></button>
      </div>
    </section>
    <section className="panel calls-panel">
      <div className="panel-heading"><div><h2>Recent calls</h2><p>The latest conversations handled by your agents</p></div><button className="text-button" onClick={() => onNavigate("calls")}>View call history <ArrowUpRight size={14} /></button></div>
      <CallsTable compact />
    </section>
  </div>;
}

function MetricCard({ icon: Icon, label, value, suffix, detail, trend, accent }) {
  return <div className="metric-card"><div className={`metric-icon ${accent}`}><Icon size={18} /></div><div className="metric-label">{label}</div><div className="metric-value">{value}<span>{suffix}</span></div><div className={`metric-detail ${trend === "up" ? "positive" : ""}`}>{trend === "up" && <ArrowUpRight size={13} />}{detail}</div></div>;
}

function UsageChart() {
  return <div className="chart-wrap"><div className="y-axis"><span>120</span><span>80</span><span>40</span><span>0</span></div><div className="chart-area"><div className="grid-lines"><i /><i /><i /><i /></div><svg viewBox="0 0 700 190" preserveAspectRatio="none" className="chart-svg"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#8973ff" stopOpacity=".22" /><stop offset="100%" stopColor="#8973ff" stopOpacity="0" /></linearGradient></defs><path d="M0,139 C20,130 26,140 48,127 S77,112 95,125 S123,109 145,115 S163,97 187,107 S215,91 239,100 S270,78 293,90 S323,83 346,93 S371,63 393,74 S419,56 443,68 S473,45 495,57 S526,28 550,44 S579,24 598,37 S621,15 645,26 S676,8 700,18 V190 H0 Z" fill="url(#chartFill)" /><path d="M0,139 C20,130 26,140 48,127 S77,112 95,125 S123,109 145,115 S163,97 187,107 S215,91 239,100 S270,78 293,90 S323,83 346,93 S371,63 393,74 S419,56 443,68 S473,45 495,57 S526,28 550,44 S579,24 598,37 S621,15 645,26 S676,8 700,18" fill="none" stroke="#8a76ff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg><div className="x-axis"><span>May 1</span><span>May 8</span><span>May 15</span><span>May 22</span><span>May 30</span></div></div></div>;
}

function AgentRow({ agent }) {
  return <div className="agent-row"><div className={`agent-orb ${agent.color || "violet"}`}><Bot size={19} /></div><div className="agent-row-copy"><strong>{agent.name}</strong><span>{agent.role}</span></div><span className={`status-pill ${agent.status}`}>{agent.status === "active" && <i />}{agent.status}</span><ChevronRight size={15} className="row-arrow" /></div>;
}

function AgentsPage({ agents, onCreate, onToast }) {
  const list = agents.length ? agents : [{ id: "sophie", name: "Sophie", role: "Front desk receptionist", business: "Lumina Dental", status: "active", voice: "Warm · American", calls: 128, minutes: 342, color: "violet" }, { id: "milo", name: "Milo", role: "Booking assistant", business: "Northstar Fitness", status: "draft", voice: "Calm · British", calls: 0, minutes: 0, color: "blue" }];
  return <div className="dashboard inner-page"><section className="welcome-row"><div><div className="eyebrow"><Bot size={14} /> AI agent studio</div><h1>Your AI agents</h1><p>Build helpful, natural voice experiences for every customer call.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17} /> Create an agent</button></section><div className="agent-page-grid">{list.map((agent) => <div className="large-agent-card" key={agent.id}><div className="large-agent-top"><div className={`large-orb ${agent.color || "violet"}`}><Bot size={28} /></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="large-agent-title"><div><h2>{agent.name}</h2><p>{agent.role}</p></div><span className={`status-pill ${agent.status}`}>{agent.status === "active" && <i />}{agent.status}</span></div><div className="agent-business"><Globe2 size={14} /> {agent.business}</div><div className="agent-stats"><div><strong>{agent.calls ?? 0}</strong><span>Calls</span></div><div><strong>{agent.minutes ?? 0}</strong><span>Minutes</span></div><div><strong>{agent.voice}</strong><span>Voice</span></div></div><button className="secondary-button full" onClick={() => onToast(`${agent.name} is ready for configuration.`)}>Open agent <ArrowUpRight size={15} /></button></div>)}<button className="new-agent-card" onClick={onCreate}><span><Plus size={22} /></span><strong>Create a new agent</strong><small>Start from a blank canvas</small></button></div></div>;
}

function CallsPage() {
  return <div className="dashboard inner-page"><section className="welcome-row"><div><div className="eyebrow"><PhoneCall size={14} /> Conversation center</div><h1>Call history</h1><p>Review every conversation and the outcomes your agents created.</p></div><button className="secondary-button"><FileText size={16} /> Export report</button></section><div className="filter-row"><div className="search-box"><Search size={16} /><input placeholder="Search caller or agent" /></div><button className="select-button">All agents <ChevronDown size={14} /></button><button className="select-button">Last 30 days <ChevronDown size={14} /></button></div><div className="panel calls-panel full-panel"><CallsTable /></div></div>;
}

function CallsTable({ compact = false }) {
  const shown = compact ? calls.slice(0, 3) : calls;
  return <div className="table-wrap"><table><thead><tr><th>Caller</th><th>Agent</th><th>When</th><th>Duration</th><th>Outcome</th><th /></tr></thead><tbody>{shown.map((call) => <tr key={`${call.name}-${call.time}`}><td><div className="caller-cell"><span className={`caller-avatar ${call.color}`}>{call.initials}</span><div><strong>{call.name}</strong><span>{call.detail}</span></div></div></td><td><div className="mini-agent"><span><Bot size={13} /></span>Sophie</div></td><td>{call.time}</td><td>{call.duration}</td><td><span className={`outcome ${call.status}`}><i />{call.outcome}</span></td><td><button className="table-more"><MoreHorizontal size={16} /></button></td></tr>)}</tbody></table></div>;
}

function BillingPage({ onToast }) {
  return <div className="dashboard inner-page"><section className="welcome-row"><div><div className="eyebrow"><CreditCard size={14} /> Account finances</div><h1>Credits & billing</h1><p>Keep your agents online with flexible, usage-based credits.</p></div><button className="primary-button" onClick={() => onToast("Checkout is ready once a payment provider is connected.")}><Plus size={17} /> Buy credits</button></section><div className="billing-summary"><div className="billing-balance"><div className="metric-icon violet"><Zap size={18} /></div><span>Available credits</span><strong>2,480</strong><small>≈ 41 hours of conversation</small><div className="progress-track"><div className="progress-fill" /></div></div><div className="billing-stat"><span>Used this month</span><strong>1,420</strong><small>credits</small></div><div className="billing-stat"><span>Average cost / call</span><strong>$0.86</strong><small>down 12% from April</small></div></div><div className="section-heading"><div><h2>Choose a credit pack</h2><p>Credits never expire and can be used across your workspace.</p></div></div><div className="price-grid">{[["Starter", "1,000", "$19", "For trying things out"], ["Growth", "5,000", "$79", "Most popular"], ["Scale", "15,000", "$199", "For busy teams"]].map(([name, credits, price, description], index) => <div className={`price-card ${index === 1 ? "featured" : ""}`} key={name}>{index === 1 && <span className="popular-tag">Best value</span>}<h3>{name}</h3><p>{description}</p><strong>{credits}<small> credits</small></strong><div className="price">{price}</div><button className={index === 1 ? "primary-button full" : "secondary-button full"} onClick={() => onToast(`${name} pack selected. Connect payments to continue.`)}>Choose {name} <ArrowUpRight size={14} /></button></div>)}</div></div>;
}

function IntegrationsPage({ githubConnected, onToast }) {
  const providers = [{ icon: CalendarDays, name: "Google Calendar", detail: "Let agents schedule appointments automatically.", status: "Not connected", color: "blue" }, { icon: Phone, name: "Phone numbers", detail: "Connect a number to receive real customer calls.", status: "Action needed", color: "peach" }, { icon: GitBranch, name: "GitHub API", detail: "Server-side project connection for GitHub workflows.", status: githubConnected ? "Connected" : "Not connected", color: "violet" }, { icon: MessageSquareText, name: "Webhooks", detail: "Send call events to your existing tools.", status: "Not connected", color: "mint" }];
  return <div className="dashboard inner-page"><section className="welcome-row"><div><div className="eyebrow"><GitBranch size={14} /> Connected services</div><h1>Integrations</h1><p>Connect the tools your agents need to take action.</p></div><button className="secondary-button" onClick={() => onToast("More integrations are coming soon.")}><Plus size={16} /> Browse integrations</button></section><div className="integration-banner"><div className="integration-banner-icon"><ShieldCheck size={22} /></div><div><strong>Your credentials stay private</strong><span>Secrets are stored server-side and are never exposed to your agents or callers.</span></div></div><div className="integration-list">{providers.map(({ icon: Icon, name, detail, status, color }) => <div className="integration-row" key={name}><div className={`integration-icon ${color}`}><Icon size={20} /></div><div className="integration-copy"><strong>{name}</strong><span>{detail}</span></div><span className={`connection-status ${status === "Connected" ? "connected" : ""}`}><i />{status}</span><button className="secondary-button small" onClick={() => onToast(status === "Connected" ? `${name} is already connected.` : `${name} setup needs provider credentials.`)}>{status === "Connected" ? "Manage" : "Connect"} <ArrowUpRight size={13} /></button></div>)}</div></div>;
}

function SettingsPage() {
  return <div className="dashboard inner-page"><section className="welcome-row"><div><div className="eyebrow"><Settings size={14} /> Workspace preferences</div><h1>Settings</h1><p>Manage your workspace profile, notifications and security.</p></div><button className="primary-button"><Check size={16} /> Saved</button></section><div className="settings-layout"><div className="settings-nav"><button className="active">General</button><button>Notifications</button><button>Security</button><button>Team members</button></div><div className="panel settings-panel"><div className="form-section"><h2>Workspace details</h2><p>These details help your agents sound like part of your business.</p><label>Workspace name<input defaultValue="Lumina Dental" /></label><label>Default language<select defaultValue="English (US)"><option>English (US)</option><option>English (UK)</option><option>Spanish</option><option>French</option></select></label></div><div className="form-section"><h2>Notifications</h2><p>Choose what you want to hear about.</p><Toggle label="Low credit alerts" detail="Get notified when your balance needs attention." enabled /><Toggle label="Call summaries" detail="Receive a summary after every completed call." enabled /><Toggle label="Weekly usage report" detail="A weekly overview of your workspace activity." /></div></div></div></div>;
}

function Toggle({ label, detail, enabled = false }) {
  const [on, setOn] = useState(enabled);
  return <div className="toggle-row"><div><strong>{label}</strong><span>{detail}</span></div><button className={`toggle ${on ? "on" : ""}`} onClick={() => setOn((value) => !value)}><i /></button></div>;
}

function CreateAgentModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", business: "", purpose: "" });
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/agents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onCreated(data.agent);
    } catch {
      setSaving(false);
    }
  };
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><div className="modal"><div className="modal-head"><div><span className="modal-kicker"><Sparkles size={14} /> New AI agent</span><h2>Give your agent a purpose</h2><p>Start with the basics. You can fine-tune the voice and behavior next.</p></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><form onSubmit={submit}><label>Agent name<input autoFocus required placeholder="e.g. Sophie" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label>Business name<input required placeholder="e.g. Lumina Dental" value={form.business} onChange={(event) => setForm({ ...form, business: event.target.value })} /></label><label>What should it help with?<textarea placeholder="e.g. Answer questions, share prices and book appointments." value={form.purpose} onChange={(event) => setForm({ ...form, purpose: event.target.value })} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Creating..." : "Create draft"} <ArrowUpRight size={15} /></button></div></form></div></div>;
}

createRoot(document.getElementById("root")).render(<App />);