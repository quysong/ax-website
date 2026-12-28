import { memo, type CSSProperties } from "react";
import { styled } from "styled-components";

type PetalDepth = "background" | "foreground";

type PetalSpec = {
  id: string;
  src: string;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  swayDurationSec: number;
  delaySec: number;
  swayPx: number;
  rotateStartDeg: number;
  rotateEndDeg: number;
  opacity: number;
  mobileVisible: boolean;
  blurPx?: number;
};

/**
 * Deterministic SSR-safe petal presets placed along outer & center-gap lanes
 * so petals gently frame the Hero composition without crossing faces or core text.
 */
const BACKGROUND_PETALS: readonly PetalSpec[] = [
  {
    id: "bg-petal-1",
    src: "/images/petals/rose-petal-3.webp",
    leftPercent: 4.2,
    sizePx: 27,
    durationSec: 17.5,
    swayDurationSec: 5.8,
    delaySec: -4.2,
    swayPx: 28,
    rotateStartDeg: -14,
    rotateEndDeg: 34,
    opacity: 0.84,
    mobileVisible: true
  },
  {
    id: "bg-petal-2",
    src: "/images/petals/rose-petal-1.webp",
    leftPercent: 52.8,
    sizePx: 30,
    durationSec: 15.2,
    swayDurationSec: 5.1,
    delaySec: -2.6,
    swayPx: 34,
    rotateStartDeg: 12,
    rotateEndDeg: -38,
    opacity: 0.88,
    mobileVisible: true
  },
  {
    id: "bg-petal-3",
    src: "/images/petals/rose-petal-4.webp",
    leftPercent: 49.0,
    sizePx: 21,
    durationSec: 20.4,
    swayDurationSec: 6.6,
    delaySec: -11.4,
    swayPx: 26,
    rotateStartDeg: -24,
    rotateEndDeg: 28,
    opacity: 0.52,
    mobileVisible: false
  },
  {
    id: "bg-petal-4",
    src: "/images/petals/rose-petal-2.webp",
    leftPercent: 55.2,
    sizePx: 24,
    durationSec: 18.8,
    swayDurationSec: 6.1,
    delaySec: -8.5,
    swayPx: 38,
    rotateStartDeg: 18,
    rotateEndDeg: 62,
    opacity: 0.68,
    mobileVisible: false
  },
  {
    id: "bg-petal-5",
    src: "/images/petals/rose-petal-1.webp",
    leftPercent: 83.2,
    sizePx: 32,
    durationSec: 14.4,
    swayDurationSec: 4.9,
    delaySec: -1.1,
    swayPx: 32,
    rotateStartDeg: -10,
    rotateEndDeg: 42,
    opacity: 0.88,
    mobileVisible: true
  },
  {
    id: "bg-petal-6",
    src: "/images/petals/rose-petal-3.webp",
    leftPercent: 93.0,
    sizePx: 27,
    durationSec: 16.8,
    swayDurationSec: 5.5,
    delaySec: -9.8,
    swayPx: 28,
    rotateStartDeg: 22,
    rotateEndDeg: -30,
    opacity: 0.8,
    mobileVisible: false
  }
];

const FOREGROUND_PETALS: readonly PetalSpec[] = [
  {
    id: "fg-petal-1",
    src: "/images/petals/rose-petal-2.webp",
    leftPercent: 91.5,
    sizePx: 40,
    durationSec: 19.6,
    swayDurationSec: 6.4,
    delaySec: -14.2,
    swayPx: 46,
    rotateStartDeg: -18,
    rotateEndDeg: 38,
    opacity: 0.68,
    blurPx: 2.1,
    mobileVisible: true
  },
  {
    id: "fg-petal-2",
    src: "/images/petals/rose-petal-4.webp",
    leftPercent: 12.2,
    sizePx: 34,
    durationSec: 21.2,
    swayDurationSec: 6.9,
    delaySec: -6.7,
    swayPx: 42,
    rotateStartDeg: 16,
    rotateEndDeg: -40,
    opacity: 0.48,
    blurPx: 1.8,
    mobileVisible: false
  }
];

type PetalVarStyle = CSSProperties & {
  "--petal-left": string;
  "--petal-size": string;
  "--petal-fall-duration": string;
  "--petal-sway-duration": string;
  "--petal-delay": string;
  "--petal-sway": string;
  "--petal-rot-start": string;
  "--petal-rot-end": string;
  "--petal-opacity": string;
  "--petal-blur": string;
};

const PetalLayer = styled.div<{ $depth: PetalDepth; $paused: boolean }>`
  position: absolute;
  inset: 0;
  z-index: ${({ $depth }) => ($depth === "foreground" ? 6 : 2)};
  overflow: hidden;
  pointer-events: none;
  user-select: none;

  .rose-petal-track {
    position: absolute;
    top: -48px;
    left: var(--petal-left);
    width: var(--petal-size);
    height: var(--petal-size);
    opacity: 0;
    will-change: transform, opacity;
    animation: hero-petal-fall var(--petal-fall-duration) linear
      var(--petal-delay) infinite;
    animation-play-state: ${({ $paused }) => ($paused ? "paused" : "running")};
  }

  .rose-petal-sway {
    display: block;
    width: 100%;
    height: 100%;
    will-change: transform;
    animation: hero-petal-sway var(--petal-sway-duration) ease-in-out
      var(--petal-delay) infinite alternate;
    animation-play-state: ${({ $paused }) => ($paused ? "paused" : "running")};
  }

  .rose-petal-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: blur(var(--petal-blur));
  }

  @keyframes hero-petal-fall {
    0% {
      opacity: 0;
      transform: translate3d(0, -6vh, 0);
    }
    9% {
      opacity: var(--petal-opacity);
    }
    88% {
      opacity: var(--petal-opacity);
    }
    100% {
      opacity: 0;
      transform: translate3d(0, 114vh, 0);
    }
  }

  @keyframes hero-petal-sway {
    0% {
      transform: translate3d(calc(var(--petal-sway) * -0.5), 0, 0)
        rotate(var(--petal-rot-start));
    }
    100% {
      transform: translate3d(var(--petal-sway), 0, 0)
        rotate(var(--petal-rot-end));
    }
  }

  @media (max-width: 767px) {
    .rose-petal-track.is-desktop-only {
      display: none;
    }

    .rose-petal-track {
      width: calc(var(--petal-size) * 0.82);
      height: calc(var(--petal-size) * 0.82);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

type HeroRosePetalsProps = {
  depth?: PetalDepth;
  paused: boolean;
};

const HeroRosePetals = memo(function HeroRosePetals({
  depth = "background",
  paused
}: HeroRosePetalsProps) {
  const petals = depth === "foreground" ? FOREGROUND_PETALS : BACKGROUND_PETALS;

  return (
    <PetalLayer $depth={depth} $paused={paused} aria-hidden="true">
      {petals.map((petal) => {
        const style: PetalVarStyle = {
          "--petal-left": `${petal.leftPercent}%`,
          "--petal-size": `${petal.sizePx}px`,
          "--petal-fall-duration": `${petal.durationSec}s`,
          "--petal-sway-duration": `${petal.swayDurationSec}s`,
          "--petal-delay": `${petal.delaySec}s`,
          "--petal-sway": `${petal.swayPx}px`,
          "--petal-rot-start": `${petal.rotateStartDeg}deg`,
          "--petal-rot-end": `${petal.rotateEndDeg}deg`,
          "--petal-opacity": `${petal.opacity}`,
          "--petal-blur": `${petal.blurPx ?? 0}px`
        };

        return (
          <div
            key={petal.id}
            className={
              petal.mobileVisible
                ? "rose-petal-track"
                : "rose-petal-track is-desktop-only"
            }
            style={style}
          >
            <span className="rose-petal-sway">
              <img
                className="rose-petal-img"
                src={petal.src}
                alt=""
                width={petal.sizePx}
                height={petal.sizePx}
                decoding="async"
                draggable={false}
              />
            </span>
          </div>
        );
      })}
    </PetalLayer>
  );
});

export { HeroRosePetals };
export default HeroRosePetals;
