"use client";

import { useRef, useState } from "react";

// Shared across all TipLinks: the first tooltip waits, the next ones (within 500ms) show at once.
let warm = false;
let coolTimer: ReturnType<typeof setTimeout> | undefined;

export function TipLink({ href, label, tip, external = false }: { href: string; label: string; tip: string; external?: boolean }) {
  const [show, setShow] = useState(false);
  const [instant, setInstant] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const open = () => {
    clearTimeout(timer.current);
    setInstant(warm);
    timer.current = setTimeout(() => {
      setShow(true);
      warm = true;
      clearTimeout(coolTimer);
    }, warm ? 0 : 400);
  };
  const close = () => {
    clearTimeout(timer.current);
    setShow(false);
    coolTimer = setTimeout(() => (warm = false), 500);
  };
  return (
    <a
      className={`btn light tip-host ${show ? "show" : ""} ${instant ? "instant" : ""}`}
      href={href}
      onPointerEnter={open}
      onPointerLeave={close}
      onFocus={open}
      onBlur={close}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {label}
      <span className="tip" role="tooltip">{tip}</span>
    </a>
  );
}
