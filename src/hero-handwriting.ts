import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

type Phase = "idle" | "photos-entering" | "writing" | "completed";
type Point = { x: number; y: number };
type InkNode = HTMLElement | SVGGeometryElement;
type Stroke = {
  start: number;
  end: number;
  node: InkNode;
  point: (progress: number) => Point;
  reveal: (progress: number) => void;
};

// Times include the pen lift to the first stroke of each group.
const score: ReadonlyArray<readonly [string, number, number]> = [
  [".bow-stroke", 0, 1550],
  [".hero-welcome", 360, 1000],
  [".hero-welcome-line", 300, 340],
  [".hero-name-groom", 350, 2000],
  [".hero-heart-stroke", 100, 780],
  [".hero-name-bride", 120, 2000],
  [".hero-date-line.left", 330, 180],
  [".hero-date-ornament.left path", 45, 130],
  [".hero-date-text", 65, 830],
  [".hero-date-ornament.right path", 65, 130],
  [".hero-date-line.right", 45, 180],
  [".hero-quote-line.line-1", 340, 1540],
  [".hero-quote-line.line-2", 380, 1540],
  [".hero-leaf-sprig path, .sprig-bud", 320, 975],
];
const PHOTO_END = 6200;
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

function measureStrokes(copy: HTMLElement): Stroke[] {
  const origin = copy.getBoundingClientRect();
  const strokes: Stroke[] = [];
  let time = 0;
  for (const [selector, lift, duration] of score) {
    const nodes = Array.from(copy.querySelectorAll<InkNode>(selector));
    if (!nodes.length) throw new Error("Missing handwriting target: " + selector);
    const paths = nodes.map(node => {
      if (!(node instanceof SVGElement)) return null;
      try {
        const length = node.getTotalLength();
        const matrix = node.getScreenCTM();
        if (length && matrix) return { length, matrix };
      } catch { /* Use the horizontal reveal when path metrics are unavailable. */ }
      return null;
    });
    const lengths = nodes.map((node, i) => paths[i]?.length || node.getBoundingClientRect().width);
    const total = lengths.reduce((a, b) => a + b, 0);
    if (!total) throw new Error("Empty handwriting target");
    const hop = nodes.length > 1 ? 34 : 0;
    time += lift;
    nodes.forEach((node, index) => {
      const start = time + (index ? hop : 0);
      time = start + (duration - hop * (nodes.length - 1)) * lengths[index] / total;
      const rect = node.getBoundingClientRect();
      const path = paths[index];
      if (node instanceof SVGElement && path) {
        const { length, matrix } = path;
        const dash = Number(node.getAttribute("pathLength")) || length;
        strokes.push({
          node, start, end: time,
          point(progress) {
            const p = node.getPointAtLength(progress * length).matrixTransform(matrix);
            return { x: p.x - origin.left, y: p.y - origin.top };
          },
          reveal(progress) {
            node.style.opacity = progress ? "1" : "0";
            node.style.strokeDasharray = String(dash);
            node.style.strokeDashoffset = String(dash * (1 - progress));
            node.style.fillOpacity = String(Math.max(0, progress * 4 - 3));
          }
        });
      } else {
        strokes.push({
          node, start, end: time,
          point(progress) {
            const wave = rect.height > 5 ? Math.sin(progress * Math.PI * 14) * rect.height * .055 : 0;
            return { x: rect.left - origin.left + rect.width * progress,
              y: rect.top - origin.top + rect.height * .58 + wave };
          },
          reveal(progress) {
            node.style.clipPath = progress === 1 ? "none" : `inset(-35% ${(1-progress)*100}% -35% 0)`;
            node.style.opacity = progress ? "1" : "0";
          }
        });
      }
    });
  }
  return strokes;
}

function liftBetween(from: Point, to: Point, progress: number, height: number): Point {
  const t = progress * progress * (3 - 2 * progress);
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - Math.sin(Math.PI * progress) * height
  };
}

export function useHeroHandwriting(opened: boolean, copyRef: RefObject<HTMLDivElement>, penUrl?: string) {
  const [phase, setPhase] = useState<Phase>("idle");
  useEffect(() => {
    const labels = copyRef.current?.querySelectorAll(".hero-welcome, .hero-names, .hero-quote");
    labels?.forEach(label => {
      const font = getComputedStyle(label).font;
      if (font) void document.fonts?.load(font, label.textContent ?? "").catch(() => {});
    });
  }, [copyRef]);

  useBeforePaint(() => {
    if (!opened) return;
    const copy = copyRef.current;
    const pen = copy?.querySelector<HTMLImageElement>(".hero-writing-pen");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!copy || !pen || motion.matches || !CSS.supports("clip-path", "inset(0)")) {
      setPhase("completed");
      return;
    }
    let frame = 0;
    let done = false;
    let dirty = true;
    let strokes: Stroke[] = [];
    let index = 0;
    let writing = false;
    const started = performance.now();
    let observer: ResizeObserver | undefined;
    let deadline = 0;
    const invalidate = () => { dirty = true; };
    const onScroll = () => { if (window.scrollY > 0) finish(); };
    const cleanup = () => {
      done = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      clearTimeout(deadline);
      window.removeEventListener("resize", invalidate);
      document.fonts?.removeEventListener("loadingdone", invalidate);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
      pen.removeEventListener("error", finish);
      pen.style.removeProperty("opacity");
      pen.style.removeProperty("transform");
      for (const { node } of strokes) {
        for (const property of ["opacity", "clip-path", "stroke-dasharray", "stroke-dashoffset", "fill-opacity"])
          node.style.removeProperty(property);
      }
    };
    function finish() {
      if (done) return;
      cleanup();
      setPhase("completed");
    }
    function draw(now: number) {
      if (done || !copy || !pen) return;
      try {
        if (dirty) {
          strokes = measureStrokes(copy);
          dirty = false;
        }
        const elapsed = now - started - PHOTO_END;
        if (elapsed >= 0) {
          if (!pen.naturalWidth) return finish();
          if (!writing) { writing = true; setPhase("writing"); }
          while (index < strokes.length && elapsed >= strokes[index].end) {
            strokes[index++].reveal(1);
          }
          const stroke = strokes[index];
          let position: Point;
          let opacity = Math.min(1, elapsed / 100);
          if (!stroke) {
            const last = strokes[strokes.length - 1];
            const lift = Math.max(0, (elapsed - last.end - 450) / 380);
            if (lift >= 1) return finish();
            const end = last.point(1);
            position = { x: end.x + 10 * lift, y: end.y - 10 * lift };
            opacity = 1 - lift;
          } else if (elapsed < stroke.start) {
            const prev = strokes[index - 1];
            const travel = (elapsed - prev.end) / (stroke.start - prev.end);
            position = liftBetween(prev.point(1), stroke.point(0), travel, stroke.start - prev.end < 100 ? 2 : 10);
          } else {
            const progress = (elapsed - stroke.start) / (stroke.end - stroke.start);
            stroke.reveal(progress);
            position = stroke.point(progress);
          }
          pen.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
          pen.style.opacity = String(opacity);
        }
        frame = requestAnimationFrame(draw);
      } catch { finish(); }
    }
    try {
      strokes = measureStrokes(copy);
      for (const stroke of strokes) stroke.reveal(0);
      observer = new ResizeObserver(invalidate);
      observer.observe(copy);
      window.addEventListener("resize", invalidate);
      document.fonts?.addEventListener("loadingdone", invalidate);
      window.addEventListener("scroll", onScroll, { passive: true });
      motion.addEventListener("change", finish);
      document.addEventListener("visibilitychange", finish);
      pen.addEventListener("error", finish);
      if (pen.complete && !pen.naturalWidth) { finish(); return; }
      setPhase("photos-entering");
      // Restore the finished invitation even if the browser stops delivering frames.
      deadline = window.setTimeout(finish, PHOTO_END + strokes[strokes.length - 1].end + 1100);
      frame = requestAnimationFrame(draw);
    } catch { finish(); }
    return cleanup;
  }, [opened, copyRef, penUrl]);
  return phase;
}
