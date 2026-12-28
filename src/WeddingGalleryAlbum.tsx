import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { styled } from "styled-components";
import { legacyAlbumSlotIds, type AlbumSlotId, type ImageSlotId } from "./image-slots";
import type { AlbumConfig } from "./wedding-config";

type Photo = { id: AlbumSlotId; src: string; alt: string };
type Spread = { left?: Photo; right?: Photo; mobile?: Photo; complete: boolean };
type Direction = "forward" | "backward";
type PageSurface = "left" | "right" | "mobile";
type Point = { x: number; y: number };

const PAGE_CORNERS: Record<PageSurface, [Point, Point, Point, Point]> = {
  // Normalized to each page's responsive box. The inner corner sits lower on
  // the left sheet and higher on the right, matching the supplied open-book art.
  left: [
    { x: 0.025, y: 0.045 },
    { x: 0.975, y: 0.135 },
    { x: 0.985, y: 0.94 },
    { x: 0.015, y: 0.985 },
  ],
  right: [
    { x: 0.025, y: 0.135 },
    { x: 0.975, y: 0.045 },
    { x: 0.985, y: 0.94 },
    { x: 0.015, y: 0.985 },
  ],
  mobile: [
    { x: 0.025, y: 0.025 },
    { x: 0.975, y: 0.025 },
    { x: 0.975, y: 0.975 },
    { x: 0.025, y: 0.975 },
  ],
};

function bilerp(corners: [Point, Point, Point, Point], u: number, v: number): Point {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const top = {
    x: topLeft.x + (topRight.x - topLeft.x) * u,
    y: topLeft.y + (topRight.y - topLeft.y) * u,
  };
  const bottom = {
    x: bottomLeft.x + (bottomRight.x - bottomLeft.x) * u,
    y: bottomLeft.y + (bottomRight.y - bottomLeft.y) * u,
  };
  return {
    x: top.x + (bottom.x - top.x) * v,
    y: top.y + (bottom.y - top.y) * v,
  };
}

function surfacePoint(
  corners: [Point, Point, Point, Point],
  u: number,
  v: number,
  width: number,
  height: number,
  page: PageSurface,
): Point {
  const point = bilerp(corners, u, v);
  if (page === "mobile") return { x: point.x * width, y: point.y * height };
  const spineDistance = page === "left" ? u : 1 - u;
  const foldBow = Math.pow(spineDistance, 4) * Math.sin(Math.PI * v);
  const edgeBow = Math.sin(Math.PI * u) * (0.5 - v);
  const side = page === "left" ? -1 : 1;
  return {
    x: point.x * width + side * width * 0.009 * foldBow,
    y: point.y * height + height * (0.014 * edgeBow + 0.012 * foldBow),
  };
}

function traceSurfacePath(
  context: CanvasRenderingContext2D,
  corners: [Point, Point, Point, Point],
  width: number,
  height: number,
  page: PageSurface,
  u0 = 0,
  v0 = 0,
  u1 = 1,
  v1 = 1,
) {
  const steps = 28;
  context.beginPath();
  for (let index = 0; index <= steps; index += 1) {
    const u = u0 + (u1 - u0) * (index / steps);
    const point = surfacePoint(corners, u, v0, width, height, page);
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  }
  for (let index = 1; index <= steps; index += 1) {
    const v = v0 + (v1 - v0) * (index / steps);
    const point = surfacePoint(corners, u1, v, width, height, page);
    context.lineTo(point.x, point.y);
  }
  for (let index = 1; index <= steps; index += 1) {
    const u = u1 - (u1 - u0) * (index / steps);
    const point = surfacePoint(corners, u, v1, width, height, page);
    context.lineTo(point.x, point.y);
  }
  for (let index = 1; index < steps; index += 1) {
    const v = v1 - (v1 - v0) * (index / steps);
    const point = surfacePoint(corners, u0, v, width, height, page);
    context.lineTo(point.x, point.y);
  }
  context.closePath();
}

function drawTriangle(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  source: [Point, Point, Point],
  target: [Point, Point, Point],
  overlap: number,
) {
  const [s1, s2, s3] = source;
  const [t1, t2, t3] = target;
  const sourceX1 = s2.x - s1.x;
  const sourceY1 = s2.y - s1.y;
  const sourceX2 = s3.x - s1.x;
  const sourceY2 = s3.y - s1.y;
  const determinant = sourceX1 * sourceY2 - sourceX2 * sourceY1;
  if (!determinant) return;

  const targetX1 = t2.x - t1.x;
  const targetY1 = t2.y - t1.y;
  const targetX2 = t3.x - t1.x;
  const targetY2 = t3.y - t1.y;
  const a = (targetX1 * sourceY2 - targetX2 * sourceY1) / determinant;
  const c = (targetX2 * sourceX1 - targetX1 * sourceX2) / determinant;
  const b = (targetY1 * sourceY2 - targetY2 * sourceY1) / determinant;
  const d = (targetY2 * sourceX1 - targetY1 * sourceX2) / determinant;
  const e = t1.x - a * s1.x - c * s1.y;
  const f = t1.y - b * s1.x - d * s1.y;
  const center = {
    x: (t1.x + t2.x + t3.x) / 3,
    y: (t1.y + t2.y + t3.y) / 3,
  };
  const expanded = target.map((point) => {
    const distance = Math.hypot(point.x - center.x, point.y - center.y) || 1;
    return {
      x: point.x + ((point.x - center.x) / distance) * overlap,
      y: point.y + ((point.y - center.y) / distance) * overlap,
    };
  }) as [Point, Point, Point];

  context.save();
  context.beginPath();
  context.moveTo(expanded[0].x, expanded[0].y);
  context.lineTo(expanded[1].x, expanded[1].y);
  context.lineTo(expanded[2].x, expanded[2].y);
  context.closePath();
  context.clip();
  context.setTransform(a, b, c, d, e, f);
  context.drawImage(image, 0, 0);
  context.restore();
}

function drawWarpedPhoto(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  page: PageSurface,
  region: "left" | "right" | "full",
) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width < 2 || bounds.height < 2 || !image.naturalWidth || !image.naturalHeight) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(bounds.width * ratio));
  const height = Math.max(1, Math.round(bounds.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  canvas.dataset.rendered = "false";

  const corners = PAGE_CORNERS[page];
  // The album artwork is the paper surface. Draw only the printed spread half
  // so its built-in white space blends into that paper without a card edge.

  const innerMargin = page === "left" ? { left: 0.07, right: 0.035 } : { left: 0.035, right: 0.07 };
  const marginTop = 0.045;
  const marginBottom = 0.055;
  const inner = [
    surfacePoint(corners, innerMargin.left, marginTop, width, height, page),
    surfacePoint(corners, 1 - innerMargin.right, marginTop, width, height, page),
    surfacePoint(corners, 1 - innerMargin.right, 1 - marginBottom, width, height, page),
    surfacePoint(corners, innerMargin.left, 1 - marginBottom, width, height, page),
  ] as [Point, Point, Point, Point];
  const widthRatio = (
    Math.hypot(inner[1].x - inner[0].x, inner[1].y - inner[0].y) +
    Math.hypot(inner[2].x - inner[3].x, inner[2].y - inner[3].y)
  ) / 2;
  const heightRatio = (
    Math.hypot(inner[3].x - inner[0].x, inner[3].y - inner[0].y) +
    Math.hypot(inner[2].x - inner[1].x, inner[2].y - inner[1].y)
  ) / 2;
  const targetRatio = widthRatio / heightRatio;
  const splitX = Math.floor(image.naturalWidth / 2);
  const sourceLeft = region === "right" ? splitX : 0;
  const sourceWidth = region === "full"
    ? image.naturalWidth
    : region === "left"
      ? splitX
      : image.naturalWidth - splitX;
  const sourceRatio = sourceWidth / image.naturalHeight;
  const cropLeft = sourceLeft;
  let sourceTop = 0;
  let sourceHeight = image.naturalHeight;
  let destinationU0 = innerMargin.left;
  let destinationU1 = 1 - innerMargin.right;
  let destinationV0 = marginTop;
  let destinationV1 = 1 - marginBottom;

  if (sourceRatio > targetRatio) {
    const retainedHeight = targetRatio / sourceRatio;
    const verticalMargin = (1 - retainedHeight) / 2;
    destinationV0 += (destinationV1 - destinationV0) * verticalMargin;
    destinationV1 -= (1 - marginBottom - marginTop) * verticalMargin;
  } else {
    const retainedWidth = sourceRatio / targetRatio;
    const horizontalMargin = (1 - retainedWidth) / 2;
    destinationU0 += (1 - innerMargin.left - innerMargin.right) * horizontalMargin;
    destinationU1 -= (1 - innerMargin.left - innerMargin.right) * horizontalMargin;
  }

  const subdivisionsX = 28;
  const subdivisionsY = 22;
  for (let y = 0; y < subdivisionsY; y += 1) {
    for (let x = 0; x < subdivisionsX; x += 1) {
      const u0 = x / subdivisionsX;
      const u1 = (x + 1) / subdivisionsX;
      const v0 = y / subdivisionsY;
      const v1 = (y + 1) / subdivisionsY;
      const sourceLeftX = cropLeft + sourceWidth * u0;
      const sourceRightX = cropLeft + sourceWidth * u1;
      const sourceTopY = sourceTop + sourceHeight * v0;
      const sourceBottomY = sourceTop + sourceHeight * v1;
      const destinationTopLeft = surfacePoint(corners, destinationU0 + (destinationU1 - destinationU0) * u0, destinationV0 + (destinationV1 - destinationV0) * v0, width, height, page);
      const destinationTopRight = surfacePoint(corners, destinationU0 + (destinationU1 - destinationU0) * u1, destinationV0 + (destinationV1 - destinationV0) * v0, width, height, page);
      const destinationBottomRight = surfacePoint(corners, destinationU0 + (destinationU1 - destinationU0) * u1, destinationV0 + (destinationV1 - destinationV0) * v1, width, height, page);
      const destinationBottomLeft = surfacePoint(corners, destinationU0 + (destinationU1 - destinationU0) * u0, destinationV0 + (destinationV1 - destinationV0) * v1, width, height, page);
      const sourceTopLeft = { x: sourceLeftX, y: sourceTopY };
      const sourceTopRight = { x: sourceRightX, y: sourceTopY };
      const sourceBottomRight = { x: sourceRightX, y: sourceBottomY };
      const sourceBottomLeft = { x: sourceLeftX, y: sourceBottomY };
      drawTriangle(context, image, [sourceTopLeft, sourceTopRight, sourceBottomRight], [destinationTopLeft, destinationTopRight, destinationBottomRight], ratio * 1.1);
      drawTriangle(context, image, [sourceTopLeft, sourceBottomRight, sourceBottomLeft], [destinationTopLeft, destinationBottomRight, destinationBottomLeft], ratio * 1.1);
    }
  }
  context.save();
  traceSurfacePath(context, corners, width, height, page, innerMargin.left, marginTop, 1 - innerMargin.right, 1 - marginBottom);
  context.clip();
  const seamSide = page === "left" ? width : 0;
  const outerSide = page === "left" ? 0 : width;
  const foldShade = context.createLinearGradient(seamSide, 0, outerSide, 0);
  foldShade.addColorStop(0, "rgba(32, 46, 55, .075)");
  foldShade.addColorStop(0.42, "rgba(32, 46, 55, .018)");
  foldShade.addColorStop(1, "rgba(255, 255, 255, .018)");
  context.fillStyle = foldShade;
  context.fillRect(0, 0, width, height);
  context.restore();
  canvas.dataset.rendered = "true";
}

function WarpedPhotoSurface({
  photo,
  page,
  region = "full",
}: {
  photo: Photo;
  page: PageSurface;
  region?: "left" | "right" | "full";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      setFallback(true);
      return;
    }
    let disposed = false;
    const image = new Image();
    image.decoding = "async";
    const draw = () => {
      if (disposed || !image.complete || !image.naturalWidth) return;
      try {
      drawWarpedPhoto(canvas, image, page, region);
      } catch {
        setFallback(true);
      }
    };
    image.onload = draw;
    image.onerror = () => setFallback(true);
    image.src = photo.src;
    if (image.complete && image.naturalWidth) draw();

    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(draw);
    observer?.observe(canvas);
    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
      observer?.disconnect();
    };
  }, [page, photo.src, region]);

  if (fallback) return (
    <div
      className="photo-surface fallback"
      role="img"
      aria-label={photo.alt}
      style={{
        backgroundImage: `url("${photo.src}")`,
        backgroundSize: region === "full" ? "100% 100%" : "200% 100%",
        backgroundPosition: region === "right" ? "right center" : "left center",
      }}
    />
  );
  return <canvas ref={canvasRef} className="photo-surface" role="img" aria-label={photo.alt} />;
}

const AlbumSectionStyle = styled.section`
  --album-left-page-clip: polygon(0 0, 99% 1.8%, 100% 18%, 100% 48%, 99.8% 76%, 99% 98%, 82% 100%, 63% 99.8%, 43% 99.4%, 23% 98.7%, 0 97.2%, 0 70%, .2% 42%);
  --album-right-page-clip: polygon(0 1.8%, 18% .6%, 39% .1%, 61% .3%, 82% .9%, 99% 2%, 100% 25%, 100% 52%, 98% 60%, 94% 63%, 89% 67%, 86% 71%, 87% 75%, 91% 80%, 95% 86%, 98.5% 94%, 98% 98%, 80% 100%, 61% 99.8%, 41% 99.5%, 20% 98.8%, 0 97.5%, 0 70%, .1% 43%);
  --album-mobile-page-clip: polygon(2% .6%, 28% 0, 72% .2%, 98% 1%, 99.5% 35%, 100% 72%, 98% 99%, 65% 100%, 34% 99.8%, 1% 99%);
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-height: 100svh;
  display: grid;
  align-items: center;
  padding: 0;
  color: #36586d;
  background: var(--wedding-section-bg);

  .album-heading {
    position: absolute;
    z-index: 10;
    top: 1.6%;
    left: 0;
    right: 0;
    text-align: center;
    margin: 0 auto;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 620ms ease, transform 620ms cubic-bezier(.2,.75,.25,1);
  }
  &[data-entered="true"] .album-heading { opacity: 1; transform: none; }
  .album-title {
    margin: 0;
    color: #3b627b;
    font: 400 clamp(40px, 5vw, 76px)/1.03 "Great Vibes", "Cormorant Garamond", cursive;
    letter-spacing: .01em;
  }
  .album-subtitle {
    margin: 5px 0 0;
    color: #627d8e;
    font: italic 500 clamp(16px, 1.65vw, 24px)/1.25 "Cormorant Garamond", Georgia, serif;
  }
  .album-content { width: min(100%, 1672px); margin: 0 auto; }
  .album-stage {
    position: relative;
    width: min(100vw, 1672px);
    margin: 0 auto;
    aspect-ratio: 1672 / 941;
    perspective: 2400px;
    transform: scale(.98);
    opacity: 0;
    transition: transform 950ms cubic-bezier(.2,.78,.2,1), opacity 760ms ease 180ms;
    touch-action: pan-y;
    user-select: none;
  }
  &[data-entered="true"] .album-stage { opacity: 1; transform: scale(1); }
  .album-art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
    opacity: .98;
    mix-blend-mode: multiply;
    -webkit-mask-image: radial-gradient(ellipse 96% 100% at 50% 50%, #000 76%, transparent 100%);
    mask-image: radial-gradient(ellipse 96% 100% at 50% 50%, #000 76%, transparent 100%);
  }
  .mobile-art { display: none; }

  /* These coordinates follow the printed page area in the supplied 1672 × 941 artwork. */
  .spread-underlay {
    position: absolute;
    z-index: 2;
    left: 14.6%;
    right: 17.5%;
    top: 27.8%;
    bottom: 21.4%;
    display: grid;
    grid-template-columns: 47% 43.6%;
    justify-content: space-between;
    transform-style: preserve-3d;
  }
  .page-photo {
    position: relative;
    min-width: 0;
    overflow: visible;
    background: transparent;
    transform-style: preserve-3d;
  }
  .page-photo.left {
    clip-path: var(--album-left-page-clip);
  }
  .page-photo.right {
    clip-path: var(--album-right-page-clip);
  }
  .photo-surface {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    transition: filter 1120ms cubic-bezier(.36,.06,.18,1);
  }
  .photo-surface.fallback { background-repeat: no-repeat; }
  .page-photo.empty {
    background: transparent;
  }
  .page-hit {
    position: absolute;
    z-index: 7;
    top: 27%;
    bottom: 22%;
    width: 38%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
  .page-hit.previous { left: 12%; }
  .page-hit.next { right: 12%; }
  .page-hit:disabled { cursor: default; }
  .page-hit:focus-visible, .album-controls button:focus-visible {
    outline: 2px solid rgba(59,98,123,.76);
    outline-offset: -4px;
  }
  .page-hit::after {
    content: "";
    position: absolute;
    bottom: 0;
    width: 12%;
    height: 15%;
    opacity: 0;
    background: linear-gradient(135deg, transparent 47%, rgba(255,255,255,.96) 50%, rgba(53,75,87,.24) 100%);
    transition: opacity 220ms ease, transform 220ms ease;
  }
  .page-hit.previous::after { left: 0; transform-origin: left bottom; }
  .page-hit.next::after { right: 0; transform-origin: right bottom; }
  .page-hit:hover:not(:disabled)::after { opacity: .8; transform: translateY(-3px) rotate(-3deg); }
  &[data-entered="true"] .page-hit.next:not(:disabled)::after { animation: corner-hint 720ms ease 1050ms both; }
  @keyframes corner-hint {
    0%, 100% { opacity: 0; transform: none; }
    45% { opacity: .7; transform: translateY(-3px) rotate(-3deg); }
  }

  .spine-shadow {
    position: absolute;
    z-index: 5;
    top: 24.5%;
    bottom: 17.5%;
    left: calc(50% - 1.5%);
    width: 3%;
    pointer-events: none;
    background: linear-gradient(90deg, transparent, rgba(35,47,54,.13) 36%, rgba(25,37,43,.19) 50%, rgba(255,255,255,.35) 70%, transparent);
    mix-blend-mode: multiply;
  }
  .page-turn {
    position: absolute;
    z-index: 8;
    top: 27.8%;
    bottom: 21.4%;
    width: 29.6%;
    overflow: visible;
    transform-style: preserve-3d;
    pointer-events: none;
    transition: transform 1120ms cubic-bezier(.36,.06,.18,1);
  }
  .page-turn.forward { right: 17.5%; transform-origin: left center; }
  .page-turn.backward { left: 14.6%; width: 31.9%; transform-origin: right center; }
  .page-turn.forward.turning { transform: rotateY(-180deg); }
  .page-turn.backward.turning { transform: rotateY(180deg); }
  .turn-face {
    position: absolute;
    inset: 0;
    overflow: visible;
    backface-visibility: hidden;
    background: transparent;
    transform-style: preserve-3d;
  }
  .turn-face.back { transform: rotateY(180deg); }
  .turn-face.left-page {
    clip-path: var(--album-left-page-clip);
  }
  .turn-face.right-page {
    clip-path: var(--album-right-page-clip);
  }
  .turn-face.mobile-page {
    clip-path: var(--album-mobile-page-clip);
  }
  .turn-face::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background: linear-gradient(90deg, rgba(28,41,48,.23), transparent 23%, rgba(255,255,255,.28) 68%, rgba(28,41,48,.08));
  }
  .turn-face .photo-surface { position: relative; z-index: 1; }
  .page-turn.turning .photo-surface { filter: brightness(.95) drop-shadow(0 8px 10px rgba(34, 46, 53, .12)); }
  .turn-shadow {
    position: absolute;
    z-index: 4;
    top: 0;
    bottom: 0;
    width: 22%;
    opacity: .8;
    pointer-events: none;
  }
  .page-turn.forward .turn-shadow { left: 0; background: linear-gradient(90deg, rgba(22,33,39,.25), transparent); }
  .page-turn.backward .turn-shadow { right: 0; background: linear-gradient(270deg, rgba(22,33,39,.25), transparent); }

  .page-curl-hint {
    position: absolute;
    z-index: 6;
    right: 14%;
    bottom: 18%;
    display: flex;
    align-items: center;
    gap: 7px;
    color: #315c78;
    text-align: center;
    font: italic 500 clamp(14px, 1.35vw, 21px)/1.14 "Cormorant Garamond", Georgia, serif;
    pointer-events: none;
  }
  .page-curl-hint span { white-space: nowrap; }
  .page-curl-hint svg { width: clamp(20px, 2.4vw, 34px); height: auto; transform: rotate(-12deg); }
  .album-controls {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 1.8%;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 18px;
    margin: 0 auto;
    color: #4d6e82;
    opacity: 0;
    transform: translateY(5px);
    transition: opacity 500ms ease 420ms, transform 500ms ease 420ms;
  }
  &[data-entered="true"] .album-controls { opacity: 1; transform: none; }
  .album-controls button {
    display: inline-grid;
    place-items: center;
    width: 35px;
    height: 35px;
    padding: 0;
    color: inherit;
    border: 0;
    background: transparent;
    cursor: pointer;
    transition: opacity 180ms ease, transform 180ms ease;
  }
  .album-controls button:hover:not(:disabled) { transform: scale(1.08); }
  .album-controls button:disabled { opacity: .22; cursor: default; }
  .album-count { min-width: 72px; text-align: center; font: 500 clamp(18px, 1.7vw, 25px)/1 "Cormorant Garamond", Georgia, serif; letter-spacing: .08em; }

  @media (max-width: 760px) {
    min-height: 0;
    display: block;
    padding: 28px 8px 20px;
    .album-heading { position: absolute; top: 2.5%; left: 8px; right: 8px; margin-bottom: 0; }
    .album-title { font-size: clamp(42px, 10vw, 58px); }
    .album-subtitle { max-width: 330px; margin: 5px auto 0; font-size: 17px; }
    .album-content { width: 100%; }
    .album-stage { width: min(calc(100vw - 16px), 540px); aspect-ratio: 1.12 / 1; }
    .desktop-art { display: none; }
    .mobile-art { display: block; }
    .spread-underlay {
      left: 17%; right: 17%; top: 25%; bottom: 16%;
      display: block;
      border-radius: 3% 3% 5% 5%;
      background: linear-gradient(135deg, #fff, #f7f7f4);
      box-shadow: 0 13px 24px rgba(54,75,87,.2), inset 0 0 0 1px rgba(102,122,132,.1);
      overflow: hidden;
    }
    .spread-underlay .page-photo { display: none; }
    .spread-underlay .page-photo.mobile-current { display: block; position: absolute; inset: 4% 7%; padding: 0; transform: none; clip-path: var(--album-mobile-page-clip); }
    .page-hit { top: 25%; bottom: 16%; width: 17%; }
    .page-hit.previous { left: 0; }
    .page-hit.next { right: 0; }
    .spine-shadow { display: none; }
    .page-turn { top: 27.36%; bottom: 18.36%; left: 21.62%; right: auto; width: 56.76%; }
    .page-turn.mobile-turn { transform-origin: left center; transform: rotateY(0deg); }
    .page-turn.mobile-turn.backward { transform-origin: right center; transform: rotateY(0deg); }
    .page-turn.mobile-turn.forward.turning { transform: rotateY(-180deg); }
    .page-turn.mobile-turn.backward.turning { transform: rotateY(180deg); }
    .page-curl-hint { display: none; }
    .page-curl-hint svg { width: 18px; }
    .album-controls { left: 0; right: 0; bottom: 1%; gap: 12px; margin-top: 0; }
    .album-controls button { width: 32px; height: 32px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .album-heading, .album-stage, .album-controls, .page-turn, .page-hit::after { transition-duration: 1ms !important; }
    .page-turn.turning { animation-duration: 1ms !important; }
    .page-hit.next::after { animation: none !important; }
  }
`;

export default function WeddingGalleryAlbum({
  imageUrls,
  albumOrder,
  album,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
  albumOrder: AlbumSlotId[];
  album: AlbumConfig;
}) {
  const spreads = useMemo(() => albumOrder.flatMap((id, index): Spread[] => {
    const spreadNumber = index + 1;
    const fullSrc = imageUrls[id];
    if (fullSrc) {
      const photo: Photo = { id, src: fullSrc, alt: `Ảnh cưới album ${spreadNumber}` };
      return [{ left: photo, right: photo, mobile: photo, complete: true }];
    }

    // Legacy configurations stored one image per page. Keep rendering those
    // files as-is until the corresponding complete spread is replaced in Admin.
    const legacySpreadIndex = albumOrder.indexOf(id);
    const idSpreadNumber = Number(id.slice("album-spread-".length));
    const legacyIndex = Number.isFinite(idSpreadNumber) ? idSpreadNumber - 1 : legacySpreadIndex;
    const legacyLeftId = legacyAlbumSlotIds[legacyIndex * 2];
    const legacyRightId = legacyAlbumSlotIds[legacyIndex * 2 + 1];
    const leftSrc = legacyLeftId ? imageUrls[legacyLeftId] : undefined;
    const rightSrc = legacyRightId ? imageUrls[legacyRightId] : undefined;
    if (!leftSrc && !rightSrc) return [];
    const left: Photo | undefined = leftSrc ? { id, src: leftSrc, alt: `Ảnh cưới album ${spreadNumber}, trang trái` } : undefined;
    const right: Photo | undefined = rightSrc ? { id, src: rightSrc, alt: `Ảnh cưới album ${spreadNumber}, trang phải` } : undefined;
    return [{ left, right, mobile: left ?? right, complete: false }];
  }), [albumOrder, imageUrls]);

  const [activeSpreadIndex, setActiveSpreadIndex] = useState(0);
  const [mobileLayout, setMobileLayout] = useState(false);
  const [isTurning, setIsTurning] = useState(false);
  const [turnDirection, setTurnDirection] = useState<Direction>("forward");
  const [turning, setTurning] = useState(false);
  const [entered, setEntered] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const turnTimer = useRef<number | undefined>(undefined);
  const turnLock = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setMobileLayout(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) { setEntered(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect(); }
    }, { threshold: .12 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => { if (turnTimer.current) window.clearTimeout(turnTimer.current); }, []);

  const spreadIndex = Math.min(activeSpreadIndex, Math.max(0, spreads.length - 1));
  const currentSpread = spreads[spreadIndex];
  const currentMobilePhoto = currentSpread?.mobile;
  const atStart = spreadIndex <= 0;
  const atEnd = spreadIndex >= spreads.length - 1;
  const targetIndex = spreadIndex + (turnDirection === "forward" ? 1 : -1);
  const targetSpread = spreads[targetIndex];
  const targetPhoto = targetSpread?.mobile;

  useEffect(() => {
    const sources = [spreads[spreadIndex - 1]?.left, spreads[spreadIndex - 1]?.right, spreads[spreadIndex + 1]?.left, spreads[spreadIndex + 1]?.right];
    sources.forEach((photo) => {
      if (!photo) return;
      const image = new Image();
      image.src = photo.src;
      if (typeof image.decode === "function") void image.decode().catch(() => undefined);
    });
  }, [spreadIndex, spreads]);

  const turn = useCallback(async (direction: Direction) => {
    if (turnLock.current || isTurning) return;
    const base = spreadIndex;
    const maximum = spreads.length - 1;
    const destination = base + (direction === "forward" ? 1 : -1);
    if (destination < 0 || destination > maximum) return;
    const decodePhotos = [spreads[destination]?.left, spreads[destination]?.right];
    turnLock.current = true;
    setTurnDirection(direction);
    setIsTurning(true);
    try {
      await Promise.all(decodePhotos.filter((photo): photo is Photo => Boolean(photo)).map(async (photo) => {
        const image = new Image();
        image.src = photo.src;
        if (typeof image.decode === "function") await image.decode();
        else await new Promise<void>((resolve) => { image.onload = () => resolve(); image.onerror = () => resolve(); });
      }));
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve())));
    } catch {
      turnLock.current = false;
      setIsTurning(false);
      return;
    }
    setTurning(true);
    turnTimer.current = window.setTimeout(() => {
      setActiveSpreadIndex(destination);
      setTurning(false);
      setIsTurning(false);
      turnLock.current = false;
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 1120);
  }, [isTurning, spreadIndex, spreads]);

  const handleSwipeEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) void turn(dx < 0 ? "forward" : "backward");
  };

  const pageImage = (photo: Photo | undefined, className: string, region: "left" | "right" | "full" = "full", label = "") => {
    if (!photo) return <div className={`page-photo ${className} empty`} aria-hidden="true" />;
    const page: PageSurface = className.includes("mobile-current")
      ? "mobile"
      : className.includes("right")
        ? "right"
        : "left";
    return (
      <div className={`page-photo ${className}`}>
        <WarpedPhotoSurface photo={{ ...photo, alt: label || photo.alt }} page={page} region={page === "mobile" ? "full" : region} />
      </div>
    );
  };

  const count = `${spreads.length ? String(spreadIndex + 1).padStart(2, "0") : "00"} / ${String(spreads.length).padStart(2, "0")}`;

  return (
    <AlbumSectionStyle ref={sectionRef} id="gallery" aria-labelledby="album-heading" data-entered={entered}>
      <div className="album-content">
        <div
          className="album-stage"
          data-turning={isTurning}
          role="group"
          aria-label={mobileLayout ? "Album ảnh cưới, một spread" : "Album ảnh cưới, hai trang"}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") { event.preventDefault(); void turn("forward"); }
            if (event.key === "ArrowLeft") { event.preventDefault(); void turn("backward"); }
          }}
          onTouchStart={(event) => { const touch = event.touches[0]; swipeStart.current = { x: touch.clientX, y: touch.clientY }; }}
          onTouchEnd={handleSwipeEnd}
        >
          <header className="album-heading">
            <h2 id="album-heading" className="album-title">{album.title}</h2>
            <p className="album-subtitle">{album.subtitle}</p>
          </header>
          <img className="album-art desktop-art" src={imageUrls["bg-album"] || "/images/wedding-album-open.png"} alt="" aria-hidden="true" />
          {imageUrls["bg-album-mobile"] && <img className="album-art mobile-art" src={imageUrls["bg-album-mobile"]} alt="" aria-hidden="true" />}
          <div className="spread-underlay">
            {pageImage(mobileLayout ? currentMobilePhoto : currentSpread?.left, "left" + (mobileLayout ? " mobile-current" : ""), currentSpread?.complete ? "left" : "full")}
            {pageImage(currentSpread?.right, "right", currentSpread?.complete ? "right" : "full")}
            {isTurning && !mobileLayout && turnDirection === "forward" && targetSpread?.right && (
              <div className="page-photo right" style={{ position: "absolute", zIndex: 3, left: "56.4%", right: "0", top: 0, bottom: 0 }}>
                <WarpedPhotoSurface photo={targetSpread.right} page="right" region={targetSpread.complete ? "right" : "full"} />
              </div>
            )}
            {isTurning && !mobileLayout && turnDirection === "backward" && targetSpread?.left && (
              <div className="page-photo left" style={{ position: "absolute", zIndex: 3, left: 0, right: "53%", top: 0, bottom: 0 }}>
                <WarpedPhotoSurface photo={targetSpread.left} page="left" region={targetSpread.complete ? "left" : "full"} />
              </div>
            )}
          </div>

          <button className="page-hit previous" type="button" aria-label={mobileLayout ? "Ảnh trước" : "Lật về spread trước"} disabled={atStart || isTurning} onClick={() => void turn("backward")} />
          <button className="page-hit next" type="button" aria-label={mobileLayout ? "Ảnh tiếp theo" : "Lật tới spread tiếp theo"} disabled={atEnd || isTurning} onClick={() => void turn("forward")} />

          {isTurning && (mobileLayout ? targetPhoto : currentSpread) && (
            <div className={`page-turn ${turnDirection}${mobileLayout ? " mobile-turn" : ""}${turning ? " turning" : ""}`} aria-hidden="true">
              <div className={`turn-face front ${mobileLayout ? "mobile-page" : turnDirection === "forward" ? "right-page" : "left-page"}`}>
                {mobileLayout ? (targetPhoto && currentMobilePhoto && <WarpedPhotoSurface photo={currentMobilePhoto} page="mobile" />) : (
                  (turnDirection === "forward" ? currentSpread?.right : currentSpread?.left) && <WarpedPhotoSurface photo={(turnDirection === "forward" ? currentSpread?.right : currentSpread?.left)!} page={turnDirection === "forward" ? "right" : "left"} region={currentSpread.complete ? (turnDirection === "forward" ? "right" : "left") : "full"} />
                )}
              </div>
              <div className={`turn-face back ${mobileLayout ? "mobile-page" : turnDirection === "forward" ? "left-page" : "right-page"}`}>
                {mobileLayout ? targetPhoto && <WarpedPhotoSurface photo={targetPhoto} page="mobile" /> : (
                  (turnDirection === "forward" ? targetSpread?.left : targetSpread?.right) && <WarpedPhotoSurface photo={(turnDirection === "forward" ? targetSpread?.left : targetSpread?.right)!} page={turnDirection === "forward" ? "left" : "right"} region={targetSpread.complete ? (turnDirection === "forward" ? "left" : "right") : "full"} />
                )}
              </div>
              <div className="turn-shadow" />
            </div>
          )}
          {!mobileLayout && <div className="spine-shadow" aria-hidden="true" />}
          {!mobileLayout && !atEnd && (
            <div className="page-curl-hint" aria-hidden="true">
              <span>{album.instruction}</span>
              <svg viewBox="0 0 36 27" fill="none"><path d="M2 23C8 9 19 4 32 5M23 1l10 4-7 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          )}
          <nav className="album-controls" aria-label="Điều hướng album">
            <button type="button" aria-label="Ảnh trước" disabled={atStart || isTurning} onClick={() => void turn("backward")}><ChevronLeft size={20} strokeWidth={1.45} /></button>
            <span className="album-count" aria-live="polite">{count}</span>
            <button type="button" aria-label="Ảnh tiếp theo" disabled={atEnd || isTurning} onClick={() => void turn("forward")}><ChevronRight size={20} strokeWidth={1.45} /></button>
          </nav>
        </div>
      </div>
    </AlbumSectionStyle>
  );
}
