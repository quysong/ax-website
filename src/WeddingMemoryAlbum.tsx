import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { styled } from "styled-components";
import type { AlbumSlotId, ImageSlotId } from "./image-slots";
import { DEFAULT_ALBUM, type AlbumConfig } from "./wedding-config";

type AlbumSpreadPhoto = {
  id: string;
  src: string;
  alt: string;
};

type TurnDirection = "next" | "prev";

type TurnSession = {
  fromIndex: number;
  toIndex: number;
  direction: TurnDirection;
};

const FALLBACK_ALBUM_SPREADS: readonly AlbumSpreadPhoto[] = [
  {
    id: "fallback-1",
    src: "/images/wedding-welcome-original.png",
    alt: "Ảnh cưới Hùng Anh & Mỹ Xinh — Trang 01",
  },
  {
    id: "fallback-2",
    src: "/images/wedding-hero.webp",
    alt: "Ảnh cưới Hùng Anh & Mỹ Xinh — Trang 02",
  },
  {
    id: "fallback-3",
    src: "/images/wedding-staircase.webp",
    alt: "Ảnh cưới Hùng Anh & Mỹ Xinh — Trang 03",
  }
];

const SLICE_COUNT = 12;
const TURN_DURATION_MS = 1580;
const MOBILE_TURN_DURATION_MS = 1420;

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

function easeInOutCubic(t: number): number {
  const p = clamp01(t);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

function formatSpreadNumber(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Renders one continuous full-spread photograph clipped seamlessly to either
 * the left page [0%, 50%] or the right page [50%, 100%] of the open album.
 * Both halves compute the exact same 200%-wide full-spread layout first so
 * alignment across the central spine is mathematically exact with zero gap.
 */
const SpreadHalfCanvas = memo(function SpreadHalfCanvas({
  photo,
  side
}: {
  photo: AlbumSpreadPhoto;
  side: "left" | "right";
}) {
  return (
    <div className="half-clip">
      <div
        className="spread-full-canvas"
        style={{ left: side === "left" ? "0%" : "-100%" }}
      >
        <div className="spread-photo-mat">
          <img
            src={photo.src}
            alt={side === "left" ? photo.alt : ""}
            draggable={false}
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
});

/**
 * Renders a single 1/8th vertical strip of the turning 3D sheet.
 * Each strip carries the exact aligned slice of the full-spread canvas
 * (front face = outgoing half, back face = incoming half, un-mirrored).
 */
function TurningSliceChain({
  sliceIndex,
  direction,
  frontPhoto,
  backPhoto,
  sliceRefs,
  frontShadeRefs,
  backShadeRefs
}: {
  sliceIndex: number;
  direction: TurnDirection;
  frontPhoto: AlbumSpreadPhoto;
  backPhoto: AlbumSpreadPhoto;
  sliceRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  frontShadeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  backShadeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}) {
  const isForward = direction === "next";
  // Front face slice offset in units of 1/(SLICE_COUNT*2) of full spread:
  // Forward turns the right page (slices SLICE_COUNT .. SLICE_COUNT*2 - 1);
  // backward turns the left page (slices SLICE_COUNT - 1 .. 0).
  const frontLeftPct = isForward
    ? -(SLICE_COUNT + sliceIndex) * 100
    : -(SLICE_COUNT - 1 - sliceIndex) * 100;
  // Back face (rotated 180deg) lands un-mirrored on the opposite side:
  // Forward lands on left page (slices SLICE_COUNT - 1 .. 0);
  // backward lands on right page (slices SLICE_COUNT .. SLICE_COUNT*2 - 1).
  const backLeftPct = isForward
    ? -(SLICE_COUNT - 1 - sliceIndex) * 100
    : -(SLICE_COUNT + sliceIndex) * 100;

  const isOuterEdge = sliceIndex === SLICE_COUNT - 1;

  const child: ReactNode =
    sliceIndex < SLICE_COUNT - 1 ? (
      <TurningSliceChain
        sliceIndex={sliceIndex + 1}
        direction={direction}
        frontPhoto={frontPhoto}
        backPhoto={backPhoto}
        sliceRefs={sliceRefs}
        frontShadeRefs={frontShadeRefs}
        backShadeRefs={backShadeRefs}
      />
    ) : null;

  return (
    <div
      ref={(el) => {
        sliceRefs.current[sliceIndex] = el;
      }}
      className={`turn-slice ${isForward ? "dir-next" : "dir-prev"}${
        sliceIndex === 0 ? " is-root" : ""
      }${isOuterEdge ? " is-outer" : ""}`}
    >
      {/* Front paper face */}
      <div className="turn-face turn-face-front">
        <div className="slice-window">
          <div
            className="slice-full-canvas"
            style={{ left: `${frontLeftPct}%` }}
          >
            <div className="spread-photo-mat">
              <img
                src={frontPhoto.src}
                alt=""
                draggable={false}
              />
            </div>
          </div>
          <div
            ref={(el) => {
              frontShadeRefs.current[sliceIndex] = el;
            }}
            className="slice-lighting"
          />
        </div>
      </div>

      {/* Back paper face (rotateY(180deg) -> net 0deg when landed, never mirrored) */}
      <div className="turn-face turn-face-back">
        <div className="slice-window">
          <div
            className="slice-full-canvas"
            style={{ left: `${backLeftPct}%` }}
          >
            <div className="spread-photo-mat">
              <img
                src={backPhoto.src}
                alt=""
                draggable={false}
              />
            </div>
          </div>
          <div
            ref={(el) => {
              backShadeRefs.current[sliceIndex] = el;
            }}
            className="slice-lighting"
          />
        </div>
      </div>

      {child}
    </div>
  );
}

/**
 * Mobile curved single-page sheet: preserves full uncropped photo composition
 * while bending realistically along 8 articulated slices around the left spine.
 */
function MobileTurningSliceChain({
  sliceIndex,
  photo,
  sliceRefs,
  shadeRefs
}: {
  sliceIndex: number;
  photo: AlbumSpreadPhoto;
  sliceRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  shadeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}) {
  const isOuterEdge = sliceIndex === SLICE_COUNT - 1;
  return (
    <div
      ref={(el) => {
        sliceRefs.current[sliceIndex] = el;
      }}
      className={`mobile-turn-slice${sliceIndex === 0 ? " is-root" : ""}${
        isOuterEdge ? " is-outer" : ""
      }`}
    >
      <div className="turn-face turn-face-front">
        <div className="slice-window">
          <div
            className="mobile-slice-full-canvas"
            style={{ left: `${-sliceIndex * 100}%` }}
          >
            <div className="mobile-photo-mat">
              <img
                src={photo.src}
                alt=""
                draggable={false}
              />
            </div>
          </div>
          <div
            ref={(el) => {
              shadeRefs.current[sliceIndex] = el;
            }}
            className="slice-lighting"
          />
        </div>
      </div>
      <div className="turn-face turn-face-back mobile-paper-back" />
      {sliceIndex < SLICE_COUNT - 1 && (
        <MobileTurningSliceChain
          sliceIndex={sliceIndex + 1}
          photo={photo}
          sliceRefs={sliceRefs}
          shadeRefs={shadeRefs}
        />
      )}
    </div>
  );
}

type AlbumSectionStyleProps = {
  $mobileBg?: string;
};

const AlbumSectionStyled = styled.section<AlbumSectionStyleProps>`
  --album-ink: #4c6884;
  --album-sub: #697f96;
  --album-muted: #768ca2;
  --album-paper: #fdfefe;
  --album-paper-warm: #f6f9fc;
  --album-cover: #d9e5f1;
  --album-cover-edge: #c3d4e6;
  --page-pad-x: 4.4%;
  --page-pad-y: 7%;

  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(54px, 6.2vh, 84px) clamp(18px, 4.5vw, 64px)
    clamp(56px, 6.5vh, 88px);
  color: var(--album-ink);
  background-color: #eef4fa;
  background-image: linear-gradient(
    168deg,
    #f9fcff 0%,
    #eef5fc 50%,
    #e5eff9 100%
  );
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;

  .album-shell {
    width: min(100%, 1180px);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .album-header {
    text-align: center;
    margin-bottom: clamp(22px, 3vh, 36px);
    max-width: 680px;
  }

  .album-title {
    margin: 0;
    color: var(--album-ink);
    font:
      400 clamp(40px, 4.7vw, 66px) / 1.18 "Great Vibes",
      "Story Script",
      cursive;
    letter-spacing: 0.01em;
    opacity: 0;
    transform: translate3d(0, 12px, 0);
    transition:
      opacity 620ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .album-subtitle {
    margin: 8px auto 0;
    color: var(--album-sub);
    font:
      italic 500 clamp(16px, 1.45vw, 20px) / 1.55 "Cormorant Garamond",
      serif;
    opacity: 0;
    transform: translate3d(0, 8px, 0);
    transition:
      opacity 580ms 260ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 620ms 260ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Main desktop album stage */
  .album-stage-wrap {
    position: relative;
    width: 100%;
    display: flex;
    justify-content: center;
    outline: none;
    opacity: 0;
    transform: scale(0.97) translate3d(0, 10px, 0);
    transition:
      opacity 760ms 460ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 820ms 460ms cubic-bezier(0.22, 1, 0.36, 1);

    &:focus-visible .album-book-surface,
    &:focus-visible .mobile-album-surface {
      outline: 2px solid rgba(76, 104, 132, 0.55);
      outline-offset: 8px;
    }
  }

  /* Uploaded Desktop background containing blank open hardcover album */
  .album-backdrop-frame {
    position: relative;
    width: min(100%, 1040px);
    max-height: 70svh;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 22px 54px rgba(56, 82, 110, 0.12);
    background: #eef4fa;
  }

  .album-backdrop-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    user-select: none;
    pointer-events: none;
  }

  /* Default physical open hardcover album when no custom Desktop background is uploaded */
  .album-default-book-wrap {
    position: relative;
    width: min(100%, 930px);
    aspect-ratio: 16 / 10;
    padding: 1.5% 1.65% 2.1%;
    border-radius: 10px;
    background: linear-gradient(145deg, #e5eef7 0%, #d6e3f0 48%, #c8d8e8 100%);
    box-shadow:
      0 26px 56px rgba(52, 78, 108, 0.16),
      0 8px 18px rgba(52, 78, 108, 0.09),
      inset 0 1px 0 rgba(255, 255, 255, 0.85),
      inset 0 -2px 4px rgba(96, 124, 152, 0.16);
  }

  /* Subtle hardcover center binding dip */
  .album-default-book-wrap::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 3.4%;
    transform: translateX(-50%);
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(95, 122, 148, 0.16) 45%,
      rgba(72, 98, 126, 0.24) 50%,
      rgba(95, 122, 148, 0.16) 55%,
      transparent 100%
    );
    pointer-events: none;
  }

  /* Stacked paper thickness edge underneath default pages */
  .album-paper-stack {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 4px;
    background: var(--album-paper);
    box-shadow:
      -3px 2px 0 -1px #f4f8fb,
      -4px 3px 0 -1px rgba(132, 156, 180, 0.35),
      3px 2px 0 -1px #f4f8fb,
      4px 3px 0 -1px rgba(132, 156, 180, 0.35),
      0 4px 0 -1px #f2f6fa,
      0 5px 10px rgba(56, 82, 110, 0.14);
  }

  /* Interactive 3D album paper spread surface (used identically in custom backdrop & default modes) */
  .album-book-surface {
    position: relative;
    width: 100%;
    height: 100%;
    perspective: 2300px;
    perspective-origin: 50% 48%;
    transform-style: preserve-3d;
    user-select: none;
    border-radius: 3px;
  }

  .album-book-surface.is-overlay-positioned {
    position: absolute;
  }

  /* Layer 3 & 4: Static left & right paper halves */
  .album-static-page {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    overflow: hidden;
    background: var(--album-paper);
  }

  .album-static-page.left {
    left: 0;
    border-radius: 3px 0 0 3px;
    background: linear-gradient(90deg, #fafcfe 0%, #ffffff 86%, #f2f6fa 100%);
  }

  .album-static-page.right {
    left: 50%;
    border-radius: 0 3px 3px 0;
    background: linear-gradient(90deg, #f2f6fa 0%, #ffffff 14%, #fafcfe 100%);
  }

  /* Subtle paper micro-grain & warm daylight feel */
  .album-static-page::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      ellipse at 50% 45%,
      rgba(255, 255, 255, 0.06) 0%,
      rgba(168, 190, 214, 0.05) 100%
    );
  }

  .half-clip {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .spread-full-canvas {
    position: absolute;
    top: 0;
    width: 200%;
    height: 100%;
  }

  .spread-photo-mat {
    position: absolute;
    inset: var(--page-pad-y) var(--page-pad-x);
    overflow: hidden;
    background: #eef3f8;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      user-select: none;
    }
  }

  /* Continuous central book spine shadow across the spread photograph */
  .album-spine-shadow {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 7.5%;
    transform: translateX(-50%);
    z-index: 6;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      rgba(44, 68, 94, 0) 0%,
      rgba(44, 68, 94, 0.05) 26%,
      rgba(36, 58, 82, 0.16) 46%,
      rgba(28, 48, 70, 0.24) 50%,
      rgba(36, 58, 82, 0.14) 54%,
      rgba(44, 68, 94, 0.04) 74%,
      rgba(44, 68, 94, 0) 100%
    );
  }

  /* Dynamic cast shadows projected by the lifting/turning page onto underlying pages */
  .turn-cast-shadow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 7;
    opacity: 0;
  }

  .turn-cast-shadow.left {
    width: 50%;
    left: 0;
    background: linear-gradient(
      270deg,
      rgba(36, 56, 78, 0.28) 0%,
      rgba(36, 56, 78, 0.1) 36%,
      transparent 78%
    );
  }

  .turn-cast-shadow.right {
    width: 50%;
    left: 50%;
    background: linear-gradient(
      90deg,
      rgba(36, 56, 78, 0.28) 0%,
      rgba(36, 56, 78, 0.1) 36%,
      transparent 78%
    );
  }

  /* Layer 6: Articulated 8-slice 3D curved paper sheet */
  .turn-sheet-stage {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    z-index: 12;
    transform-style: preserve-3d;
    pointer-events: none;
  }

  .turn-sheet-stage.dir-next {
    left: 50%;
  }

  .turn-sheet-stage.dir-prev {
    left: 0;
  }

  .turn-slice {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 100%;
    transform-style: preserve-3d;
    will-change: transform;
  }

  .turn-slice.is-root {
    width: ${100 / SLICE_COUNT}%;
  }

  .turn-slice.dir-next {
    left: 100%;
    transform-origin: left center;
  }

  .turn-slice.dir-next.is-root {
    left: 0;
  }

  .turn-slice.dir-prev {
    right: 100%;
    transform-origin: right center;
  }

  .turn-slice.dir-prev.is-root {
    right: 0;
  }

  .turn-face {
    position: absolute;
    inset: 0;
    /* Tiny sub-pixel horizontal bleed eliminates hairline seams between articulated strips */
    left: -0.45px;
    right: -0.45px;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    background: var(--album-paper);
  }

  .turn-face-back {
    transform: rotateY(180deg);
  }

  /* Physical paper thickness edge along the outer edge of the turning sheet */
  .turn-slice.is-outer.dir-next .turn-face-front {
    border-right: 1.5px solid rgba(196, 212, 228, 0.85);
  }

  .turn-slice.is-outer.dir-next .turn-face-back {
    border-left: 1.5px solid rgba(196, 212, 228, 0.85);
  }

  .turn-slice.is-outer.dir-prev .turn-face-front {
    border-left: 1.5px solid rgba(196, 212, 228, 0.85);
  }

  .turn-slice.is-outer.dir-prev .turn-face-back {
    border-right: 1.5px solid rgba(196, 212, 228, 0.85);
  }

  .slice-window {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .slice-full-canvas {
    position: absolute;
    top: 0;
    width: ${SLICE_COUNT * 2 * 100}%;
    height: 100%;
  }

  .slice-lighting {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: transparent;
  }

  /* Layer 7: Interactive hit targets & subtle paper-corner hover curls */
  .page-hotspot {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    z-index: 15;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: default;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid rgba(76, 104, 132, 0.55);
      outline-offset: -3px;
    }
  }

  .page-hotspot.left {
    left: 0;
  }

  .page-hotspot.right {
    left: 50%;
  }

  .page-hotspot.is-interactive {
    cursor: pointer;
  }

  /* Subtle dog-ear paper corner lift on hover (no continuous pulsing/bouncing) */
  .corner-curl {
    position: absolute;
    bottom: 0;
    width: 0;
    height: 0;
    pointer-events: none;
    z-index: 16;
    transition:
      width 300ms cubic-bezier(0.22, 1, 0.36, 1),
      height 300ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 260ms ease;
    opacity: 0;
  }

  .corner-curl.right {
    right: 0;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.98) 0%,
      #f2f7fc 46%,
      #d6e2ee 50%,
      rgba(222, 234, 245, 0.95) 51%,
      rgba(244, 249, 254, 0.9) 100%
    );
    border-top-left-radius: 3px;
    box-shadow: -4px -3px 10px rgba(48, 72, 98, 0.16);
  }

  .corner-curl.left {
    left: 0;
    background: linear-gradient(
      225deg,
      rgba(255, 255, 255, 0.98) 0%,
      #f2f7fc 46%,
      #d6e2ee 50%,
      rgba(222, 234, 245, 0.95) 51%,
      rgba(244, 249, 254, 0.9) 100%
    );
    border-top-right-radius: 3px;
    box-shadow: 4px -3px 10px rgba(48, 72, 98, 0.16);
  }

  @media (hover: hover) and (pointer: fine) {
    .page-hotspot.right.is-interactive:hover .corner-curl.right,
    .page-hotspot.left.is-interactive:hover .corner-curl.left {
      width: 34px;
      height: 34px;
      opacity: 1;
    }
  }

  /* One-time subtle corner lift hint at end of initial entrance */
  &[data-corner-hint="true"]
    .page-hotspot.right.is-interactive
    .corner-curl.right {
    animation: corner-hint-once 760ms cubic-bezier(0.36, 0, 0.25, 1) 1 both;
  }

  @keyframes corner-hint-once {
    0% {
      width: 0;
      height: 0;
      opacity: 0;
    }
    42% {
      width: 32px;
      height: 32px;
      opacity: 1;
    }
    100% {
      width: 0;
      height: 0;
      opacity: 0;
    }
  }

  /* Footer controls: minimal chevrons, 01 / 10 indicator & subtle instruction */
  .album-footer {
    margin-top: clamp(20px, 2.8vh, 30px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    opacity: 0;
    transform: translate3d(0, 8px, 0);
    transition:
      opacity 580ms 980ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 620ms 980ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .album-indicator-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    color: var(--album-ink);
  }

  .album-chevron-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--album-ink);
    cursor: pointer;
    transition:
      color 180ms ease,
      opacity 180ms ease,
      transform 180ms ease;

    &:hover:not(:disabled) {
      color: #2f4b68;
      transform: scale(1.08);
    }

    &:disabled {
      opacity: 0.24;
      cursor: default;
    }

    &:focus-visible {
      outline: 2px solid rgba(76, 104, 132, 0.55);
      outline-offset: 2px;
    }
  }

  .album-page-counter {
    min-width: 64px;
    text-align: center;
    font:
      500 15px / 1.2 "Cormorant Garamond",
      serif;
    font-variant-numeric: lining-nums tabular-nums;
    letter-spacing: 0.16em;
    color: var(--album-ink);
  }

  .album-instruction {
    margin: 0;
    color: var(--album-muted);
    font:
      italic 500 clamp(14px, 1.2vw, 16px) / 1.45 "Cormorant Garamond",
      serif;
    letter-spacing: 0.02em;
    text-align: center;
  }

  /* Entrance visible state (latched once when scrolled into view) */
  &[data-entered="true"] {
    .album-title,
    .album-subtitle,
    .album-stage-wrap,
    .album-footer {
      opacity: 1;
      transform: none;
    }
  }

  /* Mobile single-spread responsive album (hidden on desktop) */
  .mobile-album-wrap {
    display: none;
  }

  @media (max-width: 767px) {
    padding: 46px 16px 54px;
    ${({ $mobileBg }) =>
      $mobileBg
        ? `background-image: url("${$mobileBg}"); background-size: cover; background-position: center;`
        : `background-image: linear-gradient(170deg, #f9fcff 0%, #eef5fc 55%, #e4eef8 100%);`}

    .album-header {
      margin-bottom: 22px;
    }

    .album-title {
      font-size: clamp(36px, 10.5vw, 52px);
    }

    .album-subtitle {
      font-size: 16px;
      padding-inline: 8px;
    }

    .desktop-album-wrap {
      display: none;
    }

    .mobile-album-wrap {
      display: block;
      width: 100%;
      max-width: 440px;
    }

    .mobile-album-cover {
      position: relative;
      width: 100%;
      padding: 10px 10px 13px 13px;
      border-radius: 10px;
      background: linear-gradient(
        145deg,
        #e5eef7 0%,
        #d5e3f0 60%,
        #c8d8e8 100%
      );
      box-shadow:
        0 18px 36px rgba(52, 78, 108, 0.16),
        0 4px 12px rgba(52, 78, 108, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.85);
    }

    .mobile-album-surface {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      border-radius: 4px;
      background: var(--album-paper);
      perspective: 1600px;
      perspective-origin: 45% 50%;
      transform-style: preserve-3d;
      touch-action: pan-y;
      box-shadow:
        3px 2px 0 -1px #f3f7fb,
        4px 3px 0 -1px rgba(132, 156, 180, 0.35),
        0 4px 10px rgba(56, 82, 110, 0.12);
    }

    .mobile-static-sheet {
      position: absolute;
      inset: 0;
      border-radius: 4px;
      overflow: hidden;
      background: linear-gradient(90deg, #eff5fa 0%, #ffffff 10%, #fbfdff 100%);
    }

    .mobile-photo-mat {
      position: absolute;
      inset: 6% 5.2%;
      overflow: hidden;
      background: #eef3f8;

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        user-select: none;
      }
    }

    .mobile-spine-edge {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 7%;
      z-index: 6;
      pointer-events: none;
      background: linear-gradient(
        90deg,
        rgba(38, 60, 84, 0.18) 0%,
        rgba(38, 60, 84, 0.06) 45%,
        transparent 100%
      );
    }

    .mobile-turn-stage {
      position: absolute;
      inset: 0;
      z-index: 12;
      transform-style: preserve-3d;
      pointer-events: none;
    }

    .mobile-turn-slice {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 100%;
      left: 100%;
      transform-origin: left center;
      transform-style: preserve-3d;
      will-change: transform;
    }

    .mobile-turn-slice.is-root {
      width: ${100 / SLICE_COUNT}%;
      left: 0;
    }

    .mobile-slice-full-canvas {
      position: absolute;
      top: 0;
      width: ${SLICE_COUNT * 100}%;
      height: 100%;
    }

    .mobile-paper-back {
      background: linear-gradient(90deg, #f1f6fb 0%, #fbfdff 50%, #edf3f9 100%);
    }

    .mobile-turn-slice.is-outer .turn-face-front {
      border-right: 1.5px solid rgba(196, 212, 228, 0.85);
    }

    .mobile-cast-shadow {
      position: absolute;
      inset: 0;
      z-index: 8;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(
        90deg,
        rgba(34, 54, 76, 0.26) 0%,
        rgba(34, 54, 76, 0.1) 42%,
        transparent 80%
      );
    }

    .mobile-tap-zone {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 34%;
      z-index: 15;
      border: 0;
      padding: 0;
      background: transparent;
      -webkit-tap-highlight-color: transparent;
    }

    .mobile-tap-zone.left {
      left: 0;
    }

    .mobile-tap-zone.right {
      right: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .album-title,
    .album-subtitle,
    .album-stage-wrap,
    .album-footer,
    .corner-curl {
      transition: none !important;
      animation: none !important;
      opacity: 1 !important;
      transform: none !important;
    }

    .corner-curl {
      opacity: 0 !important;
    }
  }
`;

export default function WeddingMemoryAlbum({
  imageUrls,
  albumOrder,
  album = DEFAULT_ALBUM
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
  albumOrder: AlbumSlotId[];
  album?: AlbumConfig;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [showCornerHint, setShowCornerHint] = useState(false);
  const [currentSpreadIndex, setCurrentSpreadIndex] = useState(0);
  const [turnSession, setTurnSession] = useState<TurnSession | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [backdropRatio, setBackdropRatio] = useState<number>(16 / 9);

  const isTurningRef = useRef(false);
  const turnFrameRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const decodeCacheRef = useRef(new Map<string, Promise<void>>());
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  // Desktop 3D turning slice refs
  const desktopSliceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopFrontShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopBackShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftCastShadowRef = useRef<HTMLDivElement>(null);
  const rightCastShadowRef = useRef<HTMLDivElement>(null);

  // Mobile 3D turning slice refs
  const mobileSliceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileCastShadowRef = useRef<HTMLDivElement>(null);

  const spreads = useMemo<readonly AlbumSpreadPhoto[]>(() => {
    const uploaded = albumOrder.flatMap((slotId, index) => {
      const src = imageUrls[slotId];
      if (!src) return [];
      return [
        {
          id: slotId,
          src,
          alt: `Ảnh cưới trong album ${album.title} — Trang ${formatSpreadNumber(index + 1)}`
        }
      ];
    });
    return uploaded.length > 0 ? uploaded : FALLBACK_ALBUM_SPREADS;
  }, [album.title, albumOrder, imageUrls]);

  const totalSpreads = spreads.length;
  const safeSpreadIndex = Math.min(
    currentSpreadIndex,
    Math.max(0, totalSpreads - 1)
  );
  const currentPhoto = spreads[safeSpreadIndex] ?? spreads[0];
  const canGoPrev = safeSpreadIndex > 0;
  const canGoNext = safeSpreadIndex < totalSpreads - 1;

  const desktopBgUrl = imageUrls["bg-album"] ?? "";
  const mobileBgUrl = imageUrls["bg-album-mobile"] ?? "";

  // Clamp index only if total spreads shrinks below currentSpreadIndex (never reset otherwise)
  useEffect(() => {
    if (currentSpreadIndex >= totalSpreads && totalSpreads > 0) {
      setCurrentSpreadIndex(totalSpreads - 1);
    }
  }, [currentSpreadIndex, totalSpreads]);

  // Track responsive viewport & prefers-reduced-motion cleanly
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsMobileViewport(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    sync();
    mobileQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", sync);
    return () => {
      mobileQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, []);

  // Measure uploaded Desktop background's natural aspect ratio to preserve proportions strictly
  useEffect(() => {
    if (!desktopBgUrl) return;
    let active = true;
    const probe = new Image();
    probe.onload = () => {
      if (!active || probe.naturalWidth <= 0 || probe.naturalHeight <= 0)
        return;
      setBackdropRatio(probe.naturalWidth / probe.naturalHeight);
    };
    probe.src = desktopBgUrl;
    return () => {
      active = false;
    };
  }, [desktopBgUrl]);

  // One-time entrance observer + single subtle right-corner lift hint
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHasEntered(true);
        observer.disconnect();
        if (totalSpreads > 1) {
          hintTimerRef.current = window.setTimeout(() => {
            setShowCornerHint(true);
          }, 1350);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
    };
  }, [totalSpreads]);

  // Preload & decode helper (caches promises so images decode once)
  const preloadPhoto = useCallback((src: string): Promise<void> => {
    if (!src) return Promise.resolve();
    const cached = decodeCacheRef.current.get(src);
    if (cached) return cached;

    const promise = new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (typeof img.decode === "function") {
          void img
            .decode()
            .catch(() => undefined)
            .finally(resolve);
        } else {
          resolve();
        }
      };
      img.onerror = () => {
        decodeCacheRef.current.delete(src);
        resolve();
      };
      img.src = src;
    });
    decodeCacheRef.current.set(src, promise);
    return promise;
  }, []);

  // Preload ONLY current, next, and previous spreads (avoiding all 10 full-res simultaneously)
  useEffect(() => {
    const indices = [safeSpreadIndex, safeSpreadIndex + 1, safeSpreadIndex - 1];
    for (const idx of indices) {
      const target = spreads[idx];
      if (target) void preloadPhoto(target.src);
    }
  }, [preloadPhoto, safeSpreadIndex, spreads]);

  // Cleanup animation frames on unmount
  useEffect(() => {
    return () => {
      if (turnFrameRef.current !== null) {
        window.cancelAnimationFrame(turnFrameRef.current);
        turnFrameRef.current = null;
      }
      isTurningRef.current = false;
    };
  }, []);

  // Drive the 8-slice articulated 3D curved paper animation via one requestAnimationFrame controller
  useEffect(() => {
    if (!turnSession) return;

    const isMobile = isMobileViewport;
    const durationMs = isMobile ? MOBILE_TURN_DURATION_MS : TURN_DURATION_MS;
    const isForward = turnSession.direction === "next";
    const sign = isForward ? -1 : 1;
    let startTime: number | null = null;
    let cancelled = false;

    const applyDesktopFrame = (p: number) => {
      const e = easeInOutCubic(p);
      // Smooth bell-shaped paper curl envelope + early outer-edge lift
      const curlEnvelope = Math.pow(Math.sin(Math.PI * p), 1.15);
      const earlyLift =
        Math.sin(Math.PI * Math.min(1, p * 1.45)) * (1 - p) * (1 - p);

      const outerAngles: number[] = [];
      let sumOuter = 0;
      const scalePerSlice = 7 / (SLICE_COUNT - 1);
      for (let k = 1; k < SLICE_COUNT; k += 1) {
        const fraction = k / (SLICE_COUNT - 1);
        const angle =
          ((3.4 + 2.8 * fraction) * curlEnvelope + 2.4 * fraction * earlyLift) *
          scalePerSlice;
        outerAngles.push(angle);
        sumOuter += angle;
      }

      // Clamp spine rotation so total outer angle never clips past 180deg into destination page
      const spineAngle = Math.max(0, Math.min(180 - sumOuter, 180 * e));

      // Continuous lighting curve across normalized page width u in [0, 1] (0 = spine, 1 = outer edge)
      // Adjacent slices share exact edge colors -> zero vertical stripe banding.
      const elevationPeak = Math.sin(Math.PI * p);
      const sheetShadeAt = (u: number, isBack: boolean): string => {
        const spineShade =
          Math.pow(1 - u, 2.2) * (isBack ? 0.24 : 0.2) * elevationPeak;
        const crestDist = (u - (isBack ? 0.42 : 0.36)) / 0.32;
        const crestGlow =
          Math.exp(-(crestDist * crestDist)) * 0.13 * elevationPeak;
        const outerShade = Math.pow(u, 2.4) * 0.08 * elevationPeak;
        const net = crestGlow - spineShade - outerShade;
        if (net >= 0) {
          return `rgba(255, 255, 255, ${net.toFixed(3)})`;
        }
        return `rgba(34, 56, 80, ${Math.min(0.28, -net).toFixed(3)})`;
      };

      for (let k = 0; k < SLICE_COUNT; k += 1) {
        const localDeg = k === 0 ? spineAngle : outerAngles[k - 1];
        const sliceEl = desktopSliceRefs.current[k];
        if (sliceEl) {
          sliceEl.style.transform = `rotateY(${(sign * localDeg).toFixed(2)}deg)`;
        }

        const u0 = k / SLICE_COUNT;
        const u1 = (k + 1) / SLICE_COUNT;
        const frontShade = desktopFrontShadeRefs.current[k];
        if (frontShade) {
          // For forward turns, slice u increases left->right; for backward turns, u increases right->left.
          const leftColor = isForward
            ? sheetShadeAt(u0, false)
            : sheetShadeAt(u1, false);
          const rightColor = isForward
            ? sheetShadeAt(u1, false)
            : sheetShadeAt(u0, false);
          frontShade.style.background = `linear-gradient(90deg, ${leftColor}, ${rightColor})`;
        }
        const backShade = desktopBackShadeRefs.current[k];
        if (backShade) {
          // Back face is rotated 180deg, so its horizontal direction is inverted relative to front.
          const leftColor = isForward
            ? sheetShadeAt(u1, true)
            : sheetShadeAt(u0, true);
          const rightColor = isForward
            ? sheetShadeAt(u0, true)
            : sheetShadeAt(u1, true);
          backShade.style.background = `linear-gradient(90deg, ${leftColor}, ${rightColor})`;
        }
      }

      // Dynamic cast shadows gliding across underlying left & right pages
      const shadowIntensity = Math.sin(Math.PI * p);
      if (rightCastShadowRef.current) {
        const rightFactor = isForward
          ? Math.max(0, 1 - e * 1.15) * shadowIntensity
          : Math.max(0, e * 1.15 - 0.15) * shadowIntensity;
        rightCastShadowRef.current.style.opacity = (rightFactor * 0.9).toFixed(
          3
        );
      }
      if (leftCastShadowRef.current) {
        const leftFactor = isForward
          ? Math.max(0, e * 1.15 - 0.15) * shadowIntensity
          : Math.max(0, 1 - e * 1.15) * shadowIntensity;
        leftCastShadowRef.current.style.opacity = (leftFactor * 0.9).toFixed(3);
      }
    };

    const applyMobileFrame = (p: number) => {
      const effectiveP = isForward ? p : 1 - p;
      const e = easeInOutCubic(effectiveP);
      const curlEnvelope = Math.pow(Math.sin(Math.PI * effectiveP), 1.15);

      const outerAngles: number[] = [];
      let sumOuter = 0;
      const scalePerSlice = 7 / (SLICE_COUNT - 1);
      for (let k = 1; k < SLICE_COUNT; k += 1) {
        const fraction = k / (SLICE_COUNT - 1);
        const angle = (3.6 + 2.4 * fraction) * curlEnvelope * scalePerSlice;
        outerAngles.push(angle);
        sumOuter += angle;
      }

      // Sweep single page smoothly to -125deg around left spine so it curls cleanly out of frame
      const maxSweep = 128;
      const spineAngle = Math.max(
        0,
        Math.min(maxSweep - sumOuter, maxSweep * e)
      );
      const peak = Math.sin(Math.PI * effectiveP);

      for (let k = 0; k < SLICE_COUNT; k += 1) {
        const localDeg = k === 0 ? spineAngle : outerAngles[k - 1];
        const sliceEl = mobileSliceRefs.current[k];
        if (sliceEl) {
          sliceEl.style.transform = `rotateY(${(-localDeg).toFixed(2)}deg)`;
        }
        const u0 = k / SLICE_COUNT;
        const u1 = (k + 1) / SLICE_COUNT;
        const shadeEl = mobileShadeRefs.current[k];
        if (shadeEl) {
          const s0 = (0.18 * (1 - u0) + 0.04) * peak;
          const s1 = (0.18 * (1 - u1) + 0.04) * peak;
          shadeEl.style.background = `linear-gradient(90deg, rgba(34, 56, 80, ${s0.toFixed(3)}), rgba(34, 56, 80, ${s1.toFixed(3)}))`;
        }
      }

      const stageEl = mobileSliceRefs.current[0]?.parentElement;
      if (stageEl) {
        const fadeOut = effectiveP > 0.72 ? 1 - (effectiveP - 0.72) / 0.28 : 1;
        stageEl.style.opacity = clamp01(fadeOut).toFixed(3);
      }

      if (mobileCastShadowRef.current) {
        const shadowOpacity = Math.sin(Math.PI * effectiveP) * 0.85;
        mobileCastShadowRef.current.style.opacity = shadowOpacity.toFixed(3);
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const p = clamp01(elapsed / durationMs);

      if (isMobile) {
        applyMobileFrame(p);
      } else {
        applyDesktopFrame(p);
      }

      if (p < 1) {
        turnFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        turnFrameRef.current = null;
        setCurrentSpreadIndex(turnSession.toIndex);
        setTurnSession(null);
        isTurningRef.current = false;
      }
    };

    // Apply initial frame immediately to prevent any 1-frame flash
    if (isMobile) {
      applyMobileFrame(0);
    } else {
      applyDesktopFrame(0);
    }
    turnFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (turnFrameRef.current !== null) {
        window.cancelAnimationFrame(turnFrameRef.current);
        turnFrameRef.current = null;
      }
    };
  }, [isMobileViewport, turnSession]);

  const requestTurn = useCallback(
    async (direction: TurnDirection) => {
      if (isTurningRef.current) return;
      const targetIndex =
        direction === "next" ? safeSpreadIndex + 1 : safeSpreadIndex - 1;
      if (targetIndex < 0 || targetIndex >= totalSpreads) return;

      const targetPhoto = spreads[targetIndex];
      if (!targetPhoto) return;

      isTurningRef.current = true;
      setShowCornerHint(false);

      await preloadPhoto(targetPhoto.src);

      if (reducedMotion) {
        setCurrentSpreadIndex(targetIndex);
        isTurningRef.current = false;
        return;
      }

      setTurnSession({
        fromIndex: safeSpreadIndex,
        toIndex: targetIndex,
        direction
      });
    },
    [preloadPhoto, reducedMotion, safeSpreadIndex, spreads, totalSpreads]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        void requestTurn("next");
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        void requestTurn("prev");
      }
    },
    [requestTurn]
  );

  const handleMobilePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") {
        swipeStartRef.current = { x: event.clientX, y: event.clientY };
      }
    },
    []
  );

  const handleMobilePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) < 34 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
      void requestTurn(dx < 0 ? "next" : "prev");
    },
    [requestTurn]
  );

  // Underlying static pages during a turn vs resting state
  const fromPhoto = turnSession
    ? (spreads[turnSession.fromIndex] ?? currentPhoto)
    : currentPhoto;
  const toPhoto = turnSession
    ? (spreads[turnSession.toIndex] ?? currentPhoto)
    : currentPhoto;

  const underlyingLeftPhoto =
    turnSession && turnSession.direction === "prev" ? toPhoto : fromPhoto;
  const underlyingRightPhoto =
    turnSession && turnSession.direction === "next" ? toPhoto : fromPhoto;

  const mobileUnderlyingPhoto =
    turnSession && turnSession.direction === "next" ? toPhoto : fromPhoto;
  const mobileTurningPhoto =
    turnSession && turnSession.direction === "next" ? fromPhoto : toPhoto;

  const overlayAreaStyle: CSSProperties = {
    left: "12.4%",
    top: "27.8%",
    width: "75.2%",
    height: "49.7%"
  };

  const renderDesktopBookSurface = (isOverlay: boolean) => (
    <div
      className={
        isOverlay
          ? "album-book-surface is-overlay-positioned"
          : "album-book-surface"
      }
      style={isOverlay ? overlayAreaStyle : undefined}
    >
      {/* Layer 3 & 4: Underlying Left & Right Paper Halves */}
      <div className="album-static-page left">
        {underlyingLeftPhoto && (
          <SpreadHalfCanvas photo={underlyingLeftPhoto} side="left" />
        )}
      </div>
      <div className="album-static-page right">
        {underlyingRightPhoto && (
          <SpreadHalfCanvas photo={underlyingRightPhoto} side="right" />
        )}
      </div>

      {/* Central Spine Fold Shadow */}
      <div className="album-spine-shadow" aria-hidden="true" />

      {/* Layer 7 (Shadows): Dynamic Cast Shadows Projected by Turning Page */}
      <div
        ref={leftCastShadowRef}
        className="turn-cast-shadow left"
        aria-hidden="true"
      />
      <div
        ref={rightCastShadowRef}
        className="turn-cast-shadow right"
        aria-hidden="true"
      />

      {/* Layer 6: Independent 3D Articulated Curved Paper Sheet */}
      {turnSession && !isMobileViewport && fromPhoto && toPhoto && (
        <div
          key={`${turnSession.fromIndex}-${turnSession.toIndex}-${turnSession.direction}`}
          className={`turn-sheet-stage dir-${turnSession.direction}`}
          aria-hidden="true"
        >
          <TurningSliceChain
            sliceIndex={0}
            direction={turnSession.direction}
            frontPhoto={fromPhoto}
            backPhoto={toPhoto}
            sliceRefs={desktopSliceRefs}
            frontShadeRefs={desktopFrontShadeRefs}
            backShadeRefs={desktopBackShadeRefs}
          />
        </div>
      )}

      {/* Interactive Left & Right Page Click Targets + Subtle Hover Corner Curl */}
      <button
        type="button"
        className={`page-hotspot left${
          canGoPrev && !turnSession ? " is-interactive" : ""
        }`}
        aria-label="Lật về trang trước"
        disabled={!canGoPrev || Boolean(turnSession)}
        onClick={() => void requestTurn("prev")}
      >
        {canGoPrev && !turnSession && (
          <span className="corner-curl left" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        className={`page-hotspot right${
          canGoNext && !turnSession ? " is-interactive" : ""
        }`}
        aria-label="Lật sang trang tiếp theo"
        disabled={!canGoNext || Boolean(turnSession)}
        onClick={() => void requestTurn("next")}
      >
        {canGoNext && !turnSession && (
          <span className="corner-curl right" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  return (
    <AlbumSectionStyled
      id="gallery"
      ref={sectionRef}
      aria-labelledby="album-heading"
      data-entered={hasEntered}
      data-corner-hint={showCornerHint}
      data-turning={Boolean(turnSession)}
      $mobileBg={mobileBgUrl || undefined}
    >
      <div className="album-shell">
        <header className="album-header">
          <h2 id="album-heading" className="album-title">
            {album.title}
          </h2>
          <p className="album-subtitle">{album.subtitle}</p>
        </header>

        <div
          className="album-stage-wrap"
          role="region"
          aria-label={`Album ảnh cưới ${album.title}, trang ${safeSpreadIndex + 1} trên ${totalSpreads}`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          {/* Desktop Full-Spread Double-Page Album */}
          <div className="desktop-album-wrap" style={{ width: "100%" }}>
            {desktopBgUrl ? (
              <div
                className="album-backdrop-frame"
                style={{ aspectRatio: String(backdropRatio), margin: "0 auto" }}
              >
                <img
                  className="album-backdrop-img"
                  src={desktopBgUrl}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                />
                {renderDesktopBookSurface(true)}
              </div>
            ) : (
              <div
                className="album-default-book-wrap"
                style={{ margin: "0 auto" }}
              >
                <div className="album-paper-stack">
                  {renderDesktopBookSurface(false)}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Responsive Single-Page Album Surface */}
          <div className="mobile-album-wrap">
            <div className="mobile-album-cover">
              <div
                className="mobile-album-surface"
                onPointerDown={handleMobilePointerDown}
                onPointerUp={handleMobilePointerUp}
                onPointerCancel={() => {
                  swipeStartRef.current = null;
                }}
              >
                <div className="mobile-static-sheet">
                  {mobileUnderlyingPhoto && (
                    <div className="mobile-photo-mat">
                      <img
                        src={mobileUnderlyingPhoto.src}
                        alt={mobileUnderlyingPhoto.alt}
                        draggable={false}
                        decoding="async"
                      />
                    </div>
                  )}
                </div>

                <div className="mobile-spine-edge" aria-hidden="true" />
                <div
                  ref={mobileCastShadowRef}
                  className="mobile-cast-shadow"
                  aria-hidden="true"
                />

                {turnSession && isMobileViewport && mobileTurningPhoto && (
                  <div
                    key={`m-${turnSession.fromIndex}-${turnSession.toIndex}-${turnSession.direction}`}
                    className="mobile-turn-stage"
                    aria-hidden="true"
                  >
                    <MobileTurningSliceChain
                      sliceIndex={0}
                      photo={mobileTurningPhoto}
                      sliceRefs={mobileSliceRefs}
                      shadeRefs={mobileShadeRefs}
                    />
                  </div>
                )}

                <button
                  type="button"
                  className="mobile-tap-zone left"
                  aria-label="Trang trước"
                  disabled={!canGoPrev || Boolean(turnSession)}
                  onClick={() => void requestTurn("prev")}
                />
                <button
                  type="button"
                  className="mobile-tap-zone right"
                  aria-label="Trang tiếp theo"
                  disabled={!canGoNext || Boolean(turnSession)}
                  onClick={() => void requestTurn("next")}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="album-footer">
          <div className="album-indicator-row">
            <button
              type="button"
              className="album-chevron-btn"
              aria-label="Trang trước"
              disabled={!canGoPrev || Boolean(turnSession)}
              onClick={() => void requestTurn("prev")}
            >
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <span className="album-page-counter" aria-live="polite">
              {formatSpreadNumber(safeSpreadIndex + 1)} /{" "}
              {formatSpreadNumber(totalSpreads)}
            </span>
            <button
              type="button"
              className="album-chevron-btn"
              aria-label="Trang tiếp theo"
              disabled={!canGoNext || Boolean(turnSession)}
              onClick={() => void requestTurn("next")}
            >
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </div>
          <p className="album-instruction">{album.instruction}</p>
        </div>
      </div>
    </AlbumSectionStyled>
  );
}
