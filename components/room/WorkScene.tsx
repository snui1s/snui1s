"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { ART } from "@/app/data/art-manifest";
import type { ArtImage, Project } from "@/app/data/types";
import { codeLink, primaryLink } from "@/lib/projects";
import { BoilImage } from "../city/BoilImage";
import { Chips } from "./parts";

/*
 * The Work room as one scene. Everything is placed in 1600×900 scene units on the drawn wall,
 * so it stays stuck to the room at any screen size (1 unit = 1/16 cqw of .room-scene-box).
 */
const FRAMES = [
  { cx: 610, tilt: -2, color: "#4502ab" },
  { cx: 820, tilt: 1.4, color: "#e8705f" },
  { cx: 1030, tilt: -1, color: "#8466dc" },
];
const FRAME = { w: 176, top: 292 };
const SPINES = ["#4502ab", "#e8705f", "#8466dc", "#3a1a8c", "#c95a4c"];
const BOOK_H = [70, 80, 64, 76, 84, 68];
const PER_SHELF = 5;
const MIN_SHELVES = 3;
const SHELF_H = 96;

/** Books split into shelves, top shelf first; empty shelves pad the case up to MIN_SHELVES. */
function shelfRows(projects: Project[]) {
  const rows: { p: Project; i: number }[][] = [];
  projects.forEach((p, i) => {
    if (i % PER_SHELF === 0) rows.push([]);
    rows[rows.length - 1].push({ p, i });
  });
  while (rows.length < MIN_SHELVES) rows.push([]);
  return rows;
}

/** Something to sit on a shelf with no books yet: a plant, a lying stack, a little box. */
function ShelfDecor({ kind }: { kind: number }) {
  if (kind % 3 === 0)
    return (
      <span className="decor decor-plant" aria-hidden>
        <i />
      </span>
    );
  if (kind % 3 === 1)
    return (
      <span className="decor decor-stack" aria-hidden>
        <i />
        <i />
        <i />
      </span>
    );
  return <span className="decor decor-box" aria-hidden />;
}
const ZOOM_MS = 600;

const u = (n: number) => `${n / 16}cqw`;
const at = (x: number, y: number): React.CSSProperties => ({
  left: `${(x / 1600) * 100}%`,
  top: `${(y / 900) * 100}%`,
});
const noop = () => () => {};
const plainClick = (e: React.MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const out = { target: "_blank", rel: "noopener noreferrer" } as const;

function Canvas({ img }: { img: ArtImage }) {
  return (
    <span className="canvas">
      <BoilImage img={img} frame={{ x: img.x, y: img.y, w: img.w, h: img.h }} />
    </span>
  );
}

/** Move and scale the whole room so the frame sits at a target spot on screen. */
function zoomTo(frame: HTMLElement) {
  const zoom = document.querySelector<HTMLElement>(".scene-zoom");
  if (!zoom) return;
  zoom.style.transform = "";
  const f = frame.getBoundingClientRect(),
    z = zoom.getBoundingClientRect();
  const narrow = innerWidth < 760;
  const s = Math.min(
    3.2,
    (innerHeight * (narrow ? 0.42 : 0.62)) / f.height,
    (innerWidth * (narrow ? 0.86 : 0.5)) / f.width,
  );
  const target = narrow
    ? { x: innerWidth / 2, y: innerHeight * 0.27 }
    : { x: innerWidth * 0.32, y: innerHeight / 2 };
  const px = f.left + f.width / 2 - z.left,
    py = f.top + f.height / 2 - z.top;
  zoom.style.transform = `translate(${target.x - z.left - px * s}px, ${target.y - z.top - py * s}px) scale(${s})`;
}

export function WorkScene({
  featured,
  shelf,
}: {
  featured: Project[];
  shelf: Project[];
}) {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState<string | null>(null);
  const frames = useRef<Record<string, HTMLAnchorElement | null>>({});
  const painting = (i: number) => ART.paintings[i % ART.paintings.length];
  const hung = featured.slice(0, FRAMES.length);

  const show = useCallback((slug: string | null, animate: boolean) => {
    const zoom = document.querySelector<HTMLElement>(".scene-zoom");
    zoom?.classList.toggle("no-anim", !animate || reducedMotion());
    document.documentElement.classList.toggle("exhibit-open", !!slug);
    if (slug && frames.current[slug]) zoomTo(frames.current[slug]!);
    else if (zoom) zoom.style.transform = "";
    setOpen(slug);
    if (slug)
      setTimeout(
        () =>
          document
            .getElementById(`${slug}-title`)
            ?.focus({ preventScroll: true }),
        animate ? ZOOM_MS : 0,
      );
  }, []);

  const openExhibit = (
    slug: string,
    e: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    history.pushState(null, "", `#${slug}`);
    show(slug, true);
  };
  const closeExhibit = (e?: React.MouseEvent) => {
    if (e && !plainClick(e)) return;
    e?.preventDefault();
    if (location.hash)
      history.pushState(null, "", location.pathname + location.search);
    show(null, true);
  };

  // Deep links (/work#kemii) and Back/Forward. Re-aim the zoom if the window is resized.
  useEffect(() => {
    const sync = () => {
      const slug = location.hash.slice(1);
      show(hung.some((p) => p.slug === slug) ? slug : null, false);
    };
    const t = setTimeout(sync, 60);
    const onResize = () => {
      const slug = location.hash.slice(1);
      if (frames.current[slug]) zoomTo(frames.current[slug]!);
    };
    addEventListener("popstate", sync);
    addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      removeEventListener("popstate", sync);
      removeEventListener("resize", onResize);
      document.documentElement.classList.remove("exhibit-open");
    };
  }, [hung, show]);

  // Esc steps back out of the painting first; the room's own Esc (leave) must not run.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      document
        .querySelector<HTMLAnchorElement>(".exhibit.open .exhibit-close")
        ?.click();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [open]);

  const placards = (
    <div className={`exhibits ${mounted ? "exhibits-js" : ""}`}>
      {hung.map((p) => {
        const link = primaryLink(p),
          code = codeLink(p);
        return (
          <section
            key={p.slug}
            id={p.slug}
            className={`exhibit ${open === p.slug ? "open" : ""}`}
            aria-labelledby={`${p.slug}-title`}
          >
            <div className="paper placard">
              <a
                href="#gallery"
                className="exhibit-close"
                onClick={closeExhibit}
              >
                <span aria-hidden>←</span> Back to the gallery
              </a>
              <h2 id={`${p.slug}-title`} tabIndex={-1}>
                {p.title}
              </h2>
              <p className="lead">{p.about ?? p.blurb}</p>
              {p.highlights && p.highlights.length > 0 && (
                <>
                  <h3>What it does</h3>
                  <ul className="placard-list">
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </>
              )}
              <h3>Built with</h3>
              <Chips items={p.stack ?? p.tags} />
              <div className="exhibit-links">
                <a className="btn" href={link.href} {...out}>
                  {link.label} <span aria-hidden>→</span>
                </a>
                {code && (
                  <a className="btn light" href={code} {...out}>
                    Code
                  </a>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );

  return (
    <div
      id="gallery"
      className={`work-scene ${open ? "zoomed" : ""}`}
      onClick={(e) => open && e.target === e.currentTarget && closeExhibit()}
    >
      <div className="scene-sign" style={{ ...at(390, 150), fontSize: u(38) }}>
        <h1 tabIndex={-1}>Work</h1>
      </div>

      {hung.map((p, i) => {
        const f = FRAMES[i];
        return (
          <figure
            key={p.slug}
            className="hung"
            style={
              {
                ...at(f.cx, FRAME.top),
                width: u(FRAME.w),
                "--r": `${f.tilt}deg`,
                "--fc": f.color,
                animationDelay: `${-i * 1.4}s`,
                animationDuration: `${3.4 + i * 0.5}s`,
              } as React.CSSProperties
            }
          >
            <a
              ref={(el) => void (frames.current[p.slug] = el)}
              className="gallery-frame"
              href={`#${p.slug}`}
              onClick={(e) => openExhibit(p.slug, e)}
              aria-label={`Look closer at ${p.title}`}
            >
              <Canvas img={painting(i)} />
            </a>
            <figcaption className="plaque" style={{ fontSize: u(9.5) }}>
              <b>{p.title}</b>
              <span>{p.blurb}</span>
            </figcaption>
          </figure>
        );
      })}

      {/* a tall bookcase against the back wall: fills shelf by shelf, grows a shelf when it runs out */}
      <div
        className="scene-shelf bookcase"
        style={{ ...at(1160, 700), width: u(160) }}
      >
        {shelfRows(shelf).map((row, r) => (
          <div key={r} className="shelf-row" style={{ height: u(SHELF_H) }}>
            {row.length === 0 ? (
              <ShelfDecor kind={r} />
            ) : (
              row.map(({ p, i }) => {
                const link = primaryLink(p);
                return (
                  <a
                    key={p.slug}
                    className="book"
                    href={link.href}
                    {...out}
                    aria-label={`${p.title}: ${p.blurb} (${link.label})`}
                    style={
                      {
                        "--bc": SPINES[i % SPINES.length],
                        height: u(
                          Math.min(
                            SHELF_H - 6,
                            Math.max(
                              BOOK_H[i % BOOK_H.length],
                              p.title.length * 5.4 + 14,
                            ),
                          ),
                        ),
                        width: u(24),
                        "--r": `${[0, -3, 2, 0, 3][i % 5]}deg`,
                      } as React.CSSProperties
                    }
                  >
                    <span
                      className="spine-title"
                      style={{ fontSize: u(p.title.length > 14 ? 8.5 : 10) }}
                    >
                      {p.title}
                    </span>
                    <span className="book-tip" aria-hidden>
                      <b>{p.title}</b>
                      {p.blurb}
                      <em>{link.label} →</em>
                    </span>
                  </a>
                );
              })
            )}
          </div>
        ))}
      </div>

      {mounted ? createPortal(placards, document.body) : placards}
    </div>
  );
}
