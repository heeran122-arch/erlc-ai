"use client";

import { useEffect, useState } from "react";
import {
  Activity, ArrowRight, ArrowUp, Bot, CarFront, Check, ChevronDown,
  CircleHelp, Clock3, Code2, Command, Lightbulb,
  Menu, MessageSquare, Package, Plus, Settings2, ShieldCheck,
  Shirt, Sparkles, WandSparkles, X
} from "lucide-react";

type ToolId = "assistant" | "clothing" | "els" | "livery" | "delivery" | "developer";
type ChatMessage = { role: "user" | "assistant"; content: string };

const tools: { id: ToolId; name: string; description: string; icon: typeof Shirt; tag: string; prompt: string }[] = [
  { id: "clothing", name: "Clothing Studio", description: "Uniform concepts, outfit planning, and Roblox template guidance.", icon: Shirt, tag: "Apparel", prompt: "Help me plan a Roblox ERLC department uniform. Ask for the department, colors, patches, and uniform pieces, then give me a clear clothing design brief and template guidance." },
  { id: "els", name: "ELS Studio", description: "Emergency lighting concepts, patterns, and implementation help.", icon: Lightbulb, tag: "Lighting", prompt: "Help me design an emergency vehicle lighting setup. Ask for the vehicle type, department, lightbar style, colors, and desired pattern. Give me a structured lighting plan and implementation notes." },
  { id: "livery", name: "Livery Studio", description: "Vehicle graphics, fleet identity, and livery design briefs.", icon: CarFront, tag: "Vehicles", prompt: "Help me design a professional ERLC vehicle livery. Ask for the department, vehicle, base colors, markings, badge placement, and style. Return a structured design brief." },
  { id: "delivery", name: "Delivery Studio", description: "Build delivery scenarios, routes, objectives, and rewards.", icon: Package, tag: "Missions", prompt: "Create a detailed Roblox delivery mission. Ask for the map area, pickup and drop-off locations, vehicle, difficulty, story, and reward. Return a mission brief with clear objectives." },
  { id: "developer", name: "Developer Studio", description: "Roblox Lua assistance, systems planning, and code reviews.", icon: Code2, tag: "Development", prompt: "Act as my Roblox Studio development assistant. Help me plan a system, explain the architecture, and produce tested-minded Luau examples with clear placement instructions." },
];

const starters = [
  { title: "Design a department uniform", detail: "Plan a clean, realistic Roblox clothing set.", icon: Shirt, tool: "clothing" as ToolId },
  { title: "Build an ELS pattern", detail: "Map out a coordinated emergency lighting setup.", icon: Lightbulb, tool: "els" as ToolId },
  { title: "Create a vehicle livery", detail: "Develop a polished fleet design brief.", icon: CarFront, tool: "livery" as ToolId },
  { title: "Generate a delivery mission", detail: "Create objectives, route notes, and rewards.", icon: Package, tool: "delivery" as ToolId },
];

export default function HomePage() {
  const [active, setActive] = useState<ToolId>("assistant");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setAiConfigured(Boolean(data.aiConfigured)))
      .catch(() => setAiConfigured(false));
  }, []);

  const activeTool = tools.find((tool) => tool.id === active);
  const heading = active === "assistant" ? "Your ERLC creation workspace" : activeTool?.name ?? "Your workspace";
  const subheading = active === "assistant"
    ? "One AI workspace for the ideas, designs, and systems behind your ERLC community."
    : activeTool?.description ?? "";


  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, tool: active }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request could not be completed.");
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function openTool(tool: ToolId) {
    setActive(tool);
    setMessages([]);
    setError("");
    setMobileOpen(false);
  }

  const sidebar = (
    <>
      <div className="brand">
        <div className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></div>
        <div><div className="brand-name">ERLC <span>AI</span></div><div className="brand-caption">CREATOR WORKSPACE</div></div>
        <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="side-label">WORKSPACE</div>
      <button className={`nav-item ${active === "assistant" ? "selected" : ""}`} onClick={() => openTool("assistant")}><MessageSquare size={18}/><span>AI Assistant</span><span className="nav-live">AI</span></button>
      <div className="side-label tools-label">CREATOR TOOLS</div>
      {tools.map((tool) => {
        const Icon = tool.icon;
        return <button key={tool.id} className={`nav-item ${active === tool.id ? "selected" : ""}`} onClick={() => openTool(tool.id)}><Icon size={18}/><span>{tool.name}</span></button>;
      })}
      <div className="sidebar-spacer"/>
      <div className="sidebar-note"><div className="note-icon"><Sparkles size={16}/></div><div><strong>Made for ERLC creators</strong><p>Plan it here. Build it in your tools.</p></div></div>
      <button className="nav-item bottom-nav" onClick={() => setShowSettings(true)}><Settings2 size={18}/><span>Settings</span></button>
      <div className="profile-row"><div className="avatar">E</div><div className="profile-copy"><strong>Creator workspace</strong><span>Local preview</span></div><ChevronDown size={16} className="muted-icon"/></div>
    </>
  );

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>{sidebar}</aside>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{active === "assistant" ? "AI Assistant" : activeTool?.name}</strong></div>
          </div>
          <div className="topbar-right"><div className={`status-pill ${aiConfigured ? "connected" : "needs-setup"}`}><span/> {aiConfigured === null ? "Checking setup" : aiConfigured ? "AI connected" : "AI setup needed"}</div><button className="help-button" onClick={() => setShowSettings(true)}><CircleHelp size={17}/><span>Help</span></button></div>
        </header>

        <div className="content-wrap">
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-dot"/> ERLC CREATOR TOOLS</div><h1>{heading}</h1><p className="welcome-subtitle">{subheading}</p></div>
            <div className="welcome-actions"><button className="secondary-button" onClick={() => {setMessages([]);setError("");}}><Plus size={16}/> New chat</button></div>
          </div>

          {active === "assistant" && messages.length === 0 ? (
            <>
              <section className="hero-card">
                <div className="hero-glow"/>
                <div className="hero-content">
                  <div className="hero-kicker"><WandSparkles size={15}/> YOUR CREATIVE COPILOT</div>
                  <h2>What are we<br/><span>creating today?</span></h2>
                  <p>Describe what you have in mind. ERLC AI can help shape the idea, plan the details, and guide the build.</p>
                  <div className="hero-chips"><span><Check size={13}/> Design guidance</span><span><Check size={13}/> Development help</span><span><Check size={13}/> Project planning</span></div>
                </div>
                <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="core"><Bot size={42}/><span>AI</span></div><div className="orbit-node node-one"><Shirt size={17}/></div><div className="orbit-node node-two"><CarFront size={18}/></div><div className="orbit-node node-three"><Lightbulb size={17}/></div></div>
              </section>
              <div className="section-heading"><div><h3>Jump into a creator studio</h3><p>Purpose-built starting points for your next project.</p></div><span className="section-count">05 STUDIOS</span></div>
              <div className="studio-grid">
                {tools.map((tool) => {const Icon=tool.icon;return <button className="studio-card" key={tool.id} onClick={() => openTool(tool.id)}><div className="studio-card-top"><div className="studio-icon"><Icon size={20}/></div><span className="studio-tag">{tool.tag}</span></div><h4>{tool.name}</h4><p>{tool.description}</p><div className="card-link">Open studio <ArrowRight size={15}/></div></button>;})}
              </div>
              <div className="bottom-tip"><div className="tip-icon"><Activity size={17}/></div><div><strong>Built for the creator workflow</strong><p>Use the studios for focused tasks, or start in AI Assistant when you are not sure where to begin.</p></div></div>
            </>
          ) : (
            <section className="workspace-panel">
              <div className="panel-topline"><div className="panel-bot"><Bot size={17}/></div><div><strong>{active === "assistant" ? "ERLC AI Assistant" : activeTool?.name}</strong><span>{active === "assistant" ? "General creator support" : "Specialized creator mode"}</span></div><div className="panel-secure"><ShieldCheck size={14}/> Private session</div></div>
              <div className="chat-area">
                {messages.length === 0 ? (
                  <div className="empty-chat"><div className="empty-orb"><Sparkles size={26}/></div><h2>{active === "assistant" ? "Let's make something great." : `Let's start your ${activeTool?.tag.toLowerCase()} project.`}</h2><p>{active === "assistant" ? "Tell me what you want to create for your ERLC community, or choose a quick start below." : activeTool?.description}</p>
                    <div className="quick-start">{(active === "assistant" ? starters : [{title: "Start a new project", detail: activeTool?.description ?? "", icon: activeTool?.icon ?? Sparkles, tool: active}]).map((item) => {const Icon=item.icon;return <button key={item.title} onClick={() => sendMessage(active === "assistant" ? item.title : activeTool?.prompt ?? item.title)}><Icon size={17}/><span><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowRight size={15}/></button>;})}</div>
                    {active === "livery" && <a href="/livery" style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:16,padding:"11px 14px",borderRadius:10,background:"#4779e8",color:"#fff",fontWeight:700,fontSize:13,textDecoration:"none"}}><CarFront size={16}/> Open visual Livery Designer <ArrowRight size={15}/></a>}
                  </div>
                ) : (
                  <div className="messages-list">{messages.map((message,index)=><div className={`message-row ${message.role}`} key={index}><div className="message-avatar">{message.role === "assistant" ? <Bot size={17}/> : "Y"}</div><div className="message-body"><div className="message-author">{message.role === "assistant" ? "ERLC AI" : "You"}</div><div className="message-text">{message.content}</div></div></div>)}{busy && <div className="message-row assistant"><div className="message-avatar"><Bot size={17}/></div><div className="message-body"><div className="message-author">ERLC AI</div><div className="typing"><i/><i/><i/></div></div></div>}</div>
                )}
              </div>
              {error && <div className="error-banner"><Activity size={16}/><span>{error}</span></div>}
              <div className="composer-wrap"><div className="composer"><textarea value={input} onChange={(event)=>setInput(event.target.value)} onKeyDown={(event)=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}}} placeholder={active === "assistant" ? "Describe what you want to create..." : `Tell the ${activeTool?.name} what you need...`} rows={2}/><div className="composer-footer"><span><Command size={13}/> Enter to send · Shift + Enter for a new line</span><button className="send-button" onClick={()=>sendMessage()} disabled={!input.trim()||busy} aria-label="Send message">{busy ? <Clock3 size={17} className="spin"/> : <ArrowUp size={19}/>}</button></div></div><div className="composer-disclaimer">ERLC AI can make mistakes. Review generated plans and code before using them.</div></div>
            </section>
          )}
        </div>
        <footer className="footer"><span>ERLC AI <span className="footer-dot">•</span> Creator workspace</span><span>Independent community tool · Not affiliated with Roblox or ER:LC</span></footer>
      </section>
      {showSettings && <div className="modal-backdrop" onClick={()=>setShowSettings(false)}><div className="settings-modal" onClick={(event)=>event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">WORKSPACE</span><h2>Settings & setup</h2></div><button className="icon-button" onClick={()=>setShowSettings(false)} aria-label="Close settings"><X size={18}/></button></div><div className="setup-callout"><ShieldCheck size={20}/><div><strong>API keys stay on the server</strong><p>To activate live AI, add your AI_API_KEY in your hosting provider's environment variables. Never paste a secret key into this page or commit it to GitHub.</p></div></div><div className="settings-row"><div><strong>AI connection</strong><span>Configured through server environment variables</span></div><span className="setup-badge">Needs API key</span></div><div className="settings-row"><div><strong>Project storage</strong><span>Database and asset storage will be added in a later phase.</span></div><span className="setup-badge muted">Planned</span></div><button className="primary-button full-button" onClick={()=>setShowSettings(false)}>Done</button></div></div>}
    </main>
  );
}
