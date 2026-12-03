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
