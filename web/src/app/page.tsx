 "use client";

import { useMemo, useState } from "react";
import JSZip from "jszip";
import Link from "next/link";

type GeneratedProject = {
  projectName: string;
  description: string;
  html: string;
  model?: string;
};

const examples = [
  "Build a school management dashboard with students, teachers, attendance and fee tracking.",
  "Create an inventory and billing tool for a small electrical shop.",
  "Build a learning platform with courses, quizzes and student progress.",
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [project, setProject] = useState<GeneratedProject | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [saved, setSaved] = useState<string[]>([]);

  const projectCount = saved.length;
  const canGenerate = prompt.trim().length >= 12 && !busy;

  async function generate() {
    if (!canGenerate) return;
    setBusy(true); setError(""); setProject(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), plan }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation failed.");
      setProject(data as GeneratedProject);
      setTab("preview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function exportZip() {
    if (!project) return;
    const zip = new JSZip();
    zip.file("index.html", project.html);
    zip.file("README.md", `# ${project.projectName}\n\n${project.description}\n\nOpen index.html in a modern browser.\n`);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${slug(project.projectName)}.zip`; a.click();
    URL.revokeObjectURL(url);
  }

  function saveProject() {
    if (!project) return;
    const next = [...saved, project.projectName];
    setSaved(next);
    try { localStorage.setItem("ssai-project-names", JSON.stringify(next)); } catch {}
  }

  const previewDocument = useMemo(() => project?.html || "", [project]);

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brandMark">S</span><span>Software Studio <b>AI</b></span></div>
        <div className="navLabel">WORKSPACE</div>
        <a className="navItem active">✦ &nbsp; AI Builder</a>
        <a className="navItem">▦ &nbsp; My Projects <span className="navCount">{projectCount}</span></a>
        <a className="navItem">▤ &nbsp; Templates</a>
        <Link className="navItem" href="/admin">♙ &nbsp; Admin dashboard</Link>
        <div className="sideBottom"><div className="planCard"><span className="spark">✧</span><b>Build your ideas</b><p>Generate, preview and export front-end prototypes.</p></div><small>SOFTWARE STUDIO AI · V2.0</small></div>
      </aside>

      <section className="content">
        <header className="topbar"><div><span className="crumb">Workspace / AI Builder</span><h1>What will you create today?</h1><p className="subhead">Describe your idea. Let AI create a front-end prototype.</p></div><div className="profile">SS</div></header>

        <section className="hero">
          <div className="heroEyebrow"><span className="pulse"></span> AI SOFTWARE GENERATOR</div>
          <h2>From idea to <em>application.</em></h2>
          <p className="heroText">Tell us what you need in plain language. Start simple — refine your project after generation.</p>
          <div className="composer">
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Example: Create a school management system with student registration, attendance, fees, exams and teacher login..." maxLength={4000}/>
            <div className="composerFooter">
              <label className="selectWrap"><span>Plan</span><select value={plan} onChange={e => setPlan(e.target.value as "free" | "pro")}><option value="free">Free demo</option><option value="pro">Pro demo</option></select></label>
              <button className="generateBtn" onClick={generate} disabled={!canGenerate}>{busy ? <><span className="spinner"/> Generating...</> : <>✦ Generate project <span>→</span></>}</button>
            </div>
          </div>
          <div className="examples"><span>TRY AN EXAMPLE</span>{examples.map(x => <button key={x} onClick={() => setPrompt(x)}>{x.split(" ").slice(0,5).join(" ")}…</button>)}</div>
        </section>

        {error && <div className="errorBox">⚠ {error}</div>}

        <section className="metrics">
          <div className="metric"><span className="metricIcon">▣</span><div><b>{projectCount}</b><small>Saved this session</small></div></div>
          <div className="metric"><span className="metricIcon">✧</span><div><b>AI-powered</b><small>Prompt-based generation</small></div></div>
          <div className="metric"><span className="metricIcon">⇩</span><div><b>ZIP export</b><small>Download source files</small></div></div>
        </section>

        {project ? (
          <section className="workspace">
            <div className="workspaceHead"><div><span className="crumb">GENERATED PROJECT</span><h3>{project.projectName}</h3><p>{project.description}</p></div><div className="actions"><button className="outlineBtn" onClick={saveProject}>＋ Save</button><button className="solidBtn" onClick={exportZip}>↓ Export ZIP</button></div></div>
            <div className="tabBar"><button className={tab==="preview"?"selected":""} onClick={() => setTab("preview")}>▣ Live preview</button><button className={tab==="code"?"selected":""} onClick={() => setTab("code")}>{"</>"} Source code</button><span className="safeLabel">SANDBOXED PREVIEW</span></div>
            {tab === "preview" ? <iframe className="preview" title="Generated project preview" sandbox="allow-scripts" srcDoc={previewDocument}/> : <div className="codePanel"><div className="codeTop"><span>index.html</span><button onClick={() => navigator.clipboard.writeText(project.html)}>Copy code</button></div><pre>{project.html}</pre></div>}
            <p className="footnote">Prototype generated by {project.model || "AI"}. Review generated code before using it with real users or data.</p>
          </section>
        ) : (
          <section className="emptyState"><div className="emptyIcon">✧</div><h3>Your next project starts here</h3><p>Enter a description above to generate an application prototype, preview it and export its source.</p></section>
        )}
        <footer>© 2026 Software Studio AI <span>Built for makers, educators and small businesses.</span></footer>
      </section>
    </main>
  );
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "software-studio-project";
}
