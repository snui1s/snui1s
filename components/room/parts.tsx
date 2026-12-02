import type { Project } from "@/app/data/types";
import { codeLink, primaryLink } from "@/lib/projects";

export function Signboard({ children }: { children: React.ReactNode }) {
  return (
    <div className="signboard">
      <h1 tabIndex={-1}>{children}</h1>
    </div>
  );
}

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips" aria-label="Tools">
      {items.map((t) => (
        <li key={t} className="chip">{t}</li>
      ))}
    </ul>
  );
}

const out = { target: "_blank", rel: "noopener noreferrer" } as const;

/** A featured project: a framed picture hanging on a string. The whole frame opens the project. */
export function Frame({ project, n, color, tilt }: { project: Project; n: number; color: string; tilt: number }) {
  const link = primaryLink(project), code = codeLink(project);
  return (
    <article className="frame" style={{ "--fc": color, "--r": `${tilt}deg` } as React.CSSProperties}>
      <span className="no">No. {String(n).padStart(2, "0")}</span>
      <h3>
        <a className="stretch" href={link.href} {...out}>{project.title}</a>
      </h3>
      <p>{project.blurb}</p>
      <Chips items={project.tags} />
      <div className="card-links">
        <span className="go">{link.label} <span aria-hidden>→</span></span>
        {code && <a className="code" href={code} {...out}>Code</a>}
      </div>
    </article>
  );
}

/** Any other project: an index card on the shelf. */
export function IndexCard({ project, tilt }: { project: Project; tilt: number }) {
  const link = primaryLink(project), code = codeLink(project);
  return (
    <article className="index" style={{ "--r": `${tilt}deg` } as React.CSSProperties}>
      <h3>
        <a className="stretch" href={link.href} {...out}>{project.title}</a>
      </h3>
      <p>{project.blurb}</p>
      <div className="card-links">
        <span className="go">{link.label} <span aria-hidden>→</span></span>
        {code && <a className="code" href={code} {...out}>Code</a>}
      </div>
    </article>
  );
}

/** A sheet of paper taped to the wall. */
export function Paper({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`paper ${className}`}>{children}</section>;
}

export function Note({ color = "#ffd9d4", tilt = 1, children }: { color?: string; tilt?: number; children: React.ReactNode }) {
  return (
    <div className="note" style={{ "--nc": color, "--r": `${tilt}deg` } as React.CSSProperties}>
      {children}
    </div>
  );
}

export function Postcard({ children }: { children: React.ReactNode }) {
  return (
    <Paper className="postcard-paper">
      <span className="stamp" aria-hidden>P.</span>
      <div className="postcard">{children}</div>
    </Paper>
  );
}
