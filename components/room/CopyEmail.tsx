"use client";

import { useRef, useState } from "react";

/** Email pill with an optimistic Copy button; shakes if the clipboard refuses. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const copy = async () => {
    setCopied(true);
    try {
      await navigator.clipboard.writeText(email);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
      const el = box.current;
      if (!el) return;
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
    }
  };
  return (
    <div className="email" ref={box}>
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" className="btn" onClick={copy} aria-live="polite">
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}
