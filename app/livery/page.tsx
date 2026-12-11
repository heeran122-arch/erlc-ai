"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, Palette, WandSparkles } from "lucide-react";

type Plan = {
  title: string;
  vehicle: string;
  department: string;
  style: string;
  palette: { primary: string; secondary: string; accent: string };
  unitNumber: string;
  placements: Array<{ area: string; treatment: string }>;
  readabilityNotes: string[];
  previewChecklist: string[];
  exportNotes: string[];
};

const fieldStyle = {
  width: "100%", border: "1px solid #29364b", borderRadius: 10,
  background: "#101a2b", color: "#edf3ff", padding: "11px 12px",
  outline: "none", font: "inherit"
} as const;

export default function LiveryPage() {
  const [vehicle, setVehicle] = useState("");
  const [department, setDepartment] = useState("");
  const [unitNumber, setUnitNumber] = useState("A-01");
  const [style, setStyle] = useState("modern");
  const [primary, setPrimary] = useState("#14243A");
  const [secondary, setSecondary] = useState("#F2F5F8");
  const [accent, setAccent] = useState("#D62828");
  const [markings, setMarkings] = useState("POLICE, EMERGENCY 911");
  const [logoUsage, setLogoUsage] = useState("original");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPlan(null);
    try {
      const response = await fetch("/api/livery/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle, department, unitNumber, style,
          colors: { primary, secondary, accent },
          markings: markings.split(",").map((item) => item.trim()).filter(Boolean),
          logoUsage,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.details?.join(" ") || data.error || "Could not generate the plan.");
      setPlan(data.plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function downloadPlan() {
    if (!plan) return;
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "erlc-livery-plan.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main style={{ minHeight: "100vh", background: "#0b1220", color: "#edf3ff", padding: "28px 18px 60px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <Link href="/" style={{ color: "#9eacc2", textDecoration: "none", display: "inline-flex", gap: 8, alignItems: "center", marginBottom: 28 }}>
          <ArrowLeft size={16}/> Back to ERLC AI
        </Link>
        <div style={{ marginBottom: 24 }}>
          <div style={{ color: "#83a8ff", fontSize: 11, letterSpacing: 2, fontWeight: 700, marginBottom: 10 }}>ERLC CREATOR TOOLS / VEHICLE DESIGN</div>
          <h1 style={{ fontSize: "clamp(30px,5vw,46px)", letterSpacing: -1.5, margin: "0 0 8px" }}>Livery Designer</h1>
          <p style={{ color: "#9eacc2", maxWidth: 650, lineHeight: 1.6, margin: 0 }}>Build a fleet identity, preview the color layout, and generate a structured plan for your vehicle artwork.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 18, alignItems: "start" }}>
          <form onSubmit={generate} style={{ background: "#111c2e", border: "1px solid #24334a", borderRadius: 18, padding: 20, display: "grid", gap: 14 }}>
            <h2 style={{ fontSize: 17, margin: 0, display: "flex", gap: 9, alignItems: "center" }}><Palette size={18}/> Design details</h2>
            <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Vehicle model<input required maxLength={80} value={vehicle} onChange={e=>setVehicle(e.target.value)} placeholder="e.g. 2020 Ford Explorer" style={fieldStyle}/></label>
            <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Department / fleet name<input required maxLength={80} value={department} onChange={e=>setDepartment(e.target.value)} placeholder="e.g. Seattle Police Department" style={fieldStyle}/></label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Unit number<input required maxLength={16} value={unitNumber} onChange={e=>setUnitNumber(e.target.value)} style={fieldStyle}/></label>
              <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Style<select value={style} onChange={e=>setStyle(e.target.value)} style={fieldStyle}><option value="modern">Modern</option><option value="classic">Classic</option><option value="stealth">Stealth</option><option value="high-visibility">High visibility</option><option value="minimal">Minimal</option></select></label>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <span style={{ color: "#b9c6d9", fontSize: 13 }}>Color palette</span>
              {([{label:"Primary",value:primary,set:setPrimary},{label:"Secondary",value:secondary,set:setSecondary},{label:"Accent",value:accent,set:setAccent}] as const).map(color=><label key={color.label} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,color:"#dce5f2",fontSize:13 }}><span>{color.label}</span><span style={{display:"flex",alignItems:"center",gap:9}}><input type="color" value={color.value} onChange={e=>color.set(e.target.value)} style={{width:38,height:30,border:0,background:"transparent"}}/><code>{color.value.toUpperCase()}</code></span></label>)}
            </div>
            <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Markings, separated by commas<textarea value={markings} onChange={e=>setMarkings(e.target.value)} rows={2} placeholder="POLICE, EMERGENCY 911, K9" style={{...fieldStyle,resize:"vertical"}}/></label>
            <label style={{ display: "grid", gap: 7, color: "#b9c6d9", fontSize: 13 }}>Badge / logo use<select value={logoUsage} onChange={e=>setLogoUsage(e.target.value)} style={fieldStyle}><option value="original">Original badge</option><option value="licensed">Logo I have permission to use</option><option value="none">No logo</option></select></label>
            <button disabled={busy} type="submit" style={{ border:0,borderRadius:11,padding:"13px 16px",background:"#4779e8",color:"white",fontWeight:700,fontSize:14,display:"flex",justifyContent:"center",alignItems:"center",gap:9,opacity:busy ? 0.7 : 1,cursor:busy?"wait":"pointer" }}><WandSparkles size={17}/>{busy?"Generating plan...":"Generate livery plan"}</button>
            {error && <p role="alert" style={{color:"#ff9a9a",fontSize:13,margin:0}}>{error}</p>}
          </form>

          <div style={{ display: "grid", gap: 16 }}>
            <section style={{ background:"#111c2e",border:"1px solid #24334a",borderRadius:18,padding:20 }}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",marginBottom:15}}><h2 style={{fontSize:17,margin:0}}>Live concept preview</h2><span style={{fontSize:10,color:"#8fa4c4",letterSpacing:1}}>SIDE PROFILE MOCKUP</span></div>
              <svg viewBox="0 0 720 300" role="img" aria-label="Vehicle side profile livery color preview" style={{width:"100%",height:"auto",background:"#0c1626",borderRadius:12}}>
                <path d="M88 192 L112 157 Q126 146 181 139 L245 84 Q262 70 301 70 L430 70 Q464 70 490 101 L536 143 L608 154 Q632 161 640 190 L638 218 L78 218 Z" fill={primary} stroke="#91a3bd" strokeWidth="3"/>
                <path d="M256 86 L301 80 L420 80 Q450 80 472 108 L493 140 L214 140 Z" fill="#9bb2cb" opacity=".78"/>
                <path d="M104 176 L626 176 L638 195 L78 195 Z" fill={secondary}/>
                <path d="M100 198 L634 198 L638 210 L82 210 Z" fill={accent}/>
                <path d="M248 145 L248 190 M425 145 L425 190" stroke="#26354b" strokeWidth="4"/>
                <text x="337" y="169" textAnchor="middle" fontSize="22" fontWeight="800" fill={primary==="#FFFFFF"?"#111":"#15243a"}>{department.toUpperCase() || "DEPARTMENT"}</text>
                <text x="338" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill={primary}>{markings.split(",")[0]?.trim().toUpperCase() || "FLEET"}</text>
                <text x="550" y="169" textAnchor="middle" fontSize="18" fontWeight="900" fill={primary}>{unitNumber.toUpperCase()}</text>
                <circle cx="190" cy="216" r="38" fill="#0a0f18" stroke="#65748a" strokeWidth="6"/><circle cx="190" cy="216" r="15" fill="#9aa9bd"/>
                <circle cx="535" cy="216" r="38" fill="#0a0f18" stroke="#65748a" strokeWidth="6"/><circle cx="535" cy="216" r="15" fill="#9aa9bd"/>
                <rect x="86" y="157" width="30" height="12" rx="5" fill="#e8f0ff"/><rect x="613" y="164" width="24" height="10" rx="4" fill="#f06464"/>
              </svg>
              <div style={{display:"flex",gap:14,flexWrap:"wrap",marginTop:13}}>{[{name:"Primary",value:primary},{name:"Secondary",value:secondary},{name:"Accent",value:accent}].map(c=><span key={c.name} style={{display:"flex",alignItems:"center",gap:7,color:"#aebbd0",fontSize:12}}><i style={{width:12,height:12,borderRadius:4,background:c.value,display:"inline-block",border:"1px solid #53647d"}}/>{c.name}</span>)}</div>
              <p style={{fontSize:11,color:"#8192ab",lineHeight:1.5,margin:"13px 0 0"}}>This is a color-and-layout concept, not a UV-mapped vehicle texture. Exact panel fit comes in the export stage.</p>
            </section>

            {plan && <section style={{background:"#111c2e",border:"1px solid #2b5d4d",borderRadius:18,padding:20}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",flexWrap:"wrap"}}><div><div style={{color:"#7fdaa9",fontSize:11,letterSpacing:1,fontWeight:700,display:"flex",gap:7,alignItems:"center"}}><CheckCircle2 size={15}/> PLAN GENERATED</div><h2 style={{fontSize:18,margin:"7px 0 0"}}>{plan.title}</h2></div><button onClick={downloadPlan} style={{border:"1px solid #344863",background:"#17263b",color:"#eaf1fb",borderRadius:9,padding:"9px 12px",display:"flex",gap:7,alignItems:"center"}}><Download size={15}/> Export JSON</button></div>
              <h3 style={{fontSize:14,margin:"20px 0 8px"}}>Placement guide</h3>
              {plan.placements.map(item=><div key={item.area} style={{padding:"10px 0",borderTop:"1px solid #26364c"}}><strong style={{fontSize:13}}>{item.area}</strong><p style={{color:"#aebbd0",fontSize:12,lineHeight:1.5,margin:"4px 0 0"}}>{item.treatment}</p></div>)}
              <h3 style={{fontSize:14,margin:"17px 0 8px"}}>Preview checklist</h3>
              <ul style={{paddingLeft:18,color:"#aebbd0",fontSize:12,lineHeight:1.8}}>{plan.previewChecklist.map(item=><li key={item}>{item}</li>)}</ul>
              <h3 style={{fontSize:14,margin:"17px 0 8px"}}>Export notes</h3>
              <ul style={{paddingLeft:18,color:"#aebbd0",fontSize:12,lineHeight:1.8}}>{plan.exportNotes.map(item=><li key={item}>{item}</li>)}</ul>
            </section>}
          </div>
        </div>
      </div>
    </main>
  );
}
