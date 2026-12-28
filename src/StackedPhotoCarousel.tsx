import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent
} from "react";
import { styled } from "styled-components";

export type StackedPhoto = {
  id: string;
  src: string;
  alt: string;
  objectPosition?: string;
};

export const WELCOME_PHOTOS: readonly StackedPhoto[] = [
  {
    id: "wedding-welcome-original",
    src: "/images/wedding-welcome-original.png",
    alt: "Hùng Anh và Mỹ Xinh trong ngày cưới",
    objectPosition: "center 32%"
  },
  {
    id: "wedding-hero",
    src: "/images/wedding-hero.webp",
    alt: "Hùng Anh và Mỹ Xinh sánh bước bên nhau",
    objectPosition: "center 38%"
  },
  {
    id: "wedding-staircase",
    src: "/images/wedding-staircase.webp",
    alt: "Khoảnh khắc ngọt ngào của Hùng Anh và Mỹ Xinh",
    objectPosition: "center 34%"
  }
];

const SCALLOP_TOP_PATH = (() => {
  const waves = 24;
  const step = 360 / waves;
  let d = "M 0 14 L 0 6.5";
  for (let i = 0; i < waves; i += 1) {
    const x = i * step;
    d += ` C ${(x + step / 6).toFixed(2)} 2.3, ${(x + (step * 2) / 6).toFixed(2)} 2.3, ${(x + step / 2).toFixed(2)} 6.5`;
    d += ` C ${(x + (step * 4) / 6).toFixed(2)} 10.7, ${(x + (step * 5) / 6).toFixed(2)} 10.7, ${(x + step).toFixed(2)} 6.5`;
  }
  d += " L 360 14 Z";
  return d;
})();

type TransitionDirection = 1 | -1;

type TransitionState = {
  fromIndex: number;
  toIndex: number;
  direction: TransitionDirection;
};

type CardRole =
  | "front"
  | "back-left"
  | "back-right"
  | "hidden"
  | "leaving-forward"
  | "leaving-deep"
  | "advancing-forward"
  | "shifting-forward"
  | "emerging-forward"
  | "entering-backward"
  | "receding-backward"
  | "shifting-backward";

type PhotoCardProps = {
  photo: StackedPhoto;
  role: CardRole;
  isFront: boolean;
};

const PhotoCard = memo(function PhotoCard({
  photo,
  role,
  isFront
}: PhotoCardProps) {
  return (
    <div
      className={`polaroid-card role-${role}${isFront ? " is-main" : ""}`}
      aria-hidden={!isFront}
    >
      <svg
        className="polaroid-scallop-top"
        viewBox="0 0 360 14"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={SCALLOP_TOP_PATH} />
      </svg>
      <div className="polaroid-photo-window">
        <img
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          loading={role === "hidden" ? "lazy" : "eager"}
          decoding="async"
          style={{ objectPosition: photo.objectPosition ?? "center 32%" }}
        />
      </div>
      <img
        className="polaroid-satin-bow"
        src="/images/hero/ribbon-bow-red.png"
        width={722}
        height={529}
        alt=""
        draggable={false}
      />
      <div className="polaroid-caption" aria-hidden={!isFront}>
        <span>Our little forever</span>
        <svg
          className="polaroid-caption-heart"
          viewBox="0 0 22 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 17.6C11 17.6 2.3 12 2.3 6.5C2.3 3.8 4.4 1.9 6.9 1.9C8.7 1.9 10.2 2.9 11 4.4C11.8 2.9 13.3 1.9 15.1 1.9C17.6 1.9 19.7 3.8 19.7 6.5C19.7 12 11 17.6 11 17.6Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
});

const FLIP_DURATION_MS = 1700;
const PHOTO_HOLD_MS = 7500;

const Carousel = styled.div`
  --card-front: translate3d(0, 0, 0) rotate(6deg) scale(1);
  --card-back-left: translate3d(-22px, 8px, 0) rotate(-3deg) scale(0.965);
  --card-back-right: translate3d(22px, 15px, 0) rotate(11.5deg) scale(0.955);
  --card-compact-left: translate3d(-4px, 4px, 0) rotate(1.5deg) scale(0.975);
  --card-compact-right: translate3d(5px, 6px, 0) rotate(4deg) scale(0.97);
  --card-compact-front: translate3d(0, 4px, 0) rotate(2.5deg) scale(0.99);
  --polaroid-cream: #fcf7f0;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  outline: none;
  user-select: none;

  &:focus-visible .polaroid-tilt-shell {
    outline: 2px solid rgba(128, 28, 50, 0.45);
    outline-offset: 12px;
    border-radius: 6px;
  }

  .polaroid-entrance-shell {
    position: relative;
    width: clamp(276px, 28.5vw, 424px);
    max-width: 100%;
    margin: 0 auto;
  }

  .polaroid-tilt-shell {
    position: relative;
    width: 100%;
    aspect-ratio: 3.38 / 4.28;
    touch-action: pan-y;
    transform: perspective(1150px) rotateX(var(--tilt-y, 0deg))
      rotateY(var(--tilt-x, 0deg));
    transition: transform 340ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform;
  }

  .polaroid-card {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    padding: clamp(11px, 1.1vw, 15px) clamp(11px, 1.1vw, 15px)
      clamp(46px, 4.4vw, 60px);
    border-radius: 3px;
    background: var(--polaroid-cream);
    border: 1px solid rgba(126, 84, 74, 0.09);
    filter: drop-shadow(0 15px 24px rgba(84, 42, 36, 0.13))
      drop-shadow(0 4px 9px rgba(84, 42, 36, 0.07));
    transform-origin: 50% 54%;
    pointer-events: none;
    backface-visibility: hidden;
  }

  .polaroid-scallop-top {
    position: absolute;
    top: -7px;
    left: -0.5px;
    width: calc(100% + 1px);
    height: 10px;
    fill: var(--polaroid-cream);
    opacity: 0;
    transition: opacity 320ms ease;
    pointer-events: none;
  }

  .polaroid-card.is-main .polaroid-scallop-top {
    opacity: 1;
  }

  .polaroid-photo-window {
    position: relative;
    flex: 1;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 1.5px;
    background: #efe5dc;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .polaroid-caption {
    position: absolute;
    left: clamp(15px, 1.65vw, 23px);
    bottom: clamp(11px, 1.25vw, 16px);
    z-index: 5;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #533a37;
    font:
      500 clamp(17px, 1.58vw, 23px)/1.1 "Caveat",
      cursive;
    letter-spacing: 0.015em;
    opacity: 0;
    transition: opacity 320ms ease;
    white-space: nowrap;
  }

  .polaroid-card.is-main .polaroid-caption {
    opacity: 0.94;
  }

  .polaroid-caption-heart {
    width: clamp(12px, 1.05vw, 15px);
    height: auto;
    color: #6b4542;
    transform: translateY(1px);
    flex: none;
  }

  .role-front {
    --rest: var(--card-front);
    --compact: var(--card-compact-front);
    --appear: var(--front-delay, 2.9s);
    z-index: 4;
  }
  .role-back-left {
    --rest: var(--card-back-left);
    --compact: var(--card-compact-left);
    --appear: var(--middle-delay, 1.7s);
    z-index: 2;
  }
  .role-back-right {
    --rest: var(--card-back-right);
    --compact: var(--card-compact-right);
    --appear: .5s;
    z-index: 1;
  }
  .polaroid-card { transform: var(--rest); }
  &[data-count="1"] { --front-delay: .5s; }
  &[data-count="2"] { --front-delay: 1.7s; --middle-delay: .5s; }

  &[data-intro="true"] :is(.role-front, .role-back-left, .role-back-right) {
    animation: polaroid-arrive 1.2s var(--appear) ease-out both,
      polaroid-fan 1.4s 4.1s cubic-bezier(.32,.05,.2,1) both;
  }
  @keyframes polaroid-arrive {
    from { opacity: 0; translate: 0 14px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes polaroid-fan {
    from { transform: var(--compact); }
    to { transform: var(--rest); }
  }
  &[data-intro="true"] .is-main .polaroid-satin-bow {
    animation: polaroid-decor .42s 5.5s ease-out backwards;
  }
  &[data-intro="true"] .is-main .polaroid-caption {
    animation: polaroid-decor .42s 5.78s ease-out backwards;
  }
  @keyframes polaroid-decor { from { opacity: 0; } }

  .role-hidden {
    z-index: 0;
    opacity: 0;
    visibility: hidden;
    transform: var(--card-back-right);
  }

  /* Physical card-shuffle transitions */
  .role-leaving-forward {
    visibility: visible;
    will-change: transform;
    animation: polaroid-leave-forward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-leaving-deep {
    visibility: visible;
    will-change: transform, opacity;
    animation: polaroid-leave-deep ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-advancing-forward {
    z-index: 3;
    visibility: visible;
    will-change: transform;
    animation: polaroid-advance-forward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-shifting-forward {
    z-index: 2;
    visibility: visible;
    will-change: transform;
    animation: polaroid-shift-forward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-emerging-forward {
    z-index: 1;
    visibility: visible;
    will-change: transform, opacity;
    animation: polaroid-emerge-forward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-entering-backward {
    visibility: visible;
    will-change: transform;
    animation: polaroid-enter-backward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-receding-backward {
    z-index: 3;
    visibility: visible;
    will-change: transform;
    animation: polaroid-recede-backward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  .role-shifting-backward {
    z-index: 2;
    visibility: visible;
    will-change: transform;
    animation: polaroid-shift-backward ${FLIP_DURATION_MS}ms
      cubic-bezier(0.32, 0.08, 0.2, 1) both;
  }

  @keyframes polaroid-leave-forward {
    0% {
      z-index: 4;
      opacity: 1;
      transform: var(--card-front);
    }
    50% {
      z-index: 4;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    51% {
      z-index: 1;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    100% {
      z-index: 1;
      opacity: 1;
      transform: var(--card-back-right);
    }
  }

  @keyframes polaroid-leave-deep {
    0% {
      z-index: 4;
      opacity: 1;
      transform: var(--card-front);
    }
    50% {
      z-index: 4;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    51% {
      z-index: 0;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    86% {
      z-index: 0;
      opacity: 0.92;
      transform: var(--card-back-right);
    }
    100% {
      z-index: 0;
      opacity: 0;
      transform: var(--card-back-right);
    }
  }

  @keyframes polaroid-advance-forward {
    0% {
      transform: var(--card-back-left);
    }
    100% {
      transform: var(--card-front);
    }
  }

  @keyframes polaroid-shift-forward {
    0% {
      transform: var(--card-back-right);
    }
    100% {
      transform: var(--card-back-left);
    }
  }

  @keyframes polaroid-emerge-forward {
    0% {
      opacity: 0;
      transform: translate3d(8px, 10px, 0) rotate(7deg) scale(0.94);
    }
    35% {
      opacity: 0;
    }
    100% {
      opacity: 1;
      transform: var(--card-back-right);
    }
  }

  @keyframes polaroid-enter-backward {
    0% {
      z-index: 1;
      opacity: 1;
      transform: var(--card-back-right);
    }
    48% {
      z-index: 1;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    49% {
      z-index: 4;
      opacity: 1;
      transform: translate3d(52%, -4%, 0) rotate(13.5deg) scale(0.97);
    }
    100% {
      z-index: 4;
      opacity: 1;
      transform: var(--card-front);
    }
  }

  @keyframes polaroid-recede-backward {
    0% {
      transform: var(--card-front);
    }
    100% {
      transform: var(--card-back-left);
    }
  }

  @keyframes polaroid-shift-backward {
    0% {
      transform: var(--card-back-left);
    }
    100% {
      transform: var(--card-back-right);
    }
  }

  .polaroid-satin-bow {
    position: absolute;
    right: -12%;
    bottom: -14%;
    width: 41%;
    height: auto;
    opacity: 0;
    rotate: -4deg;
    pointer-events: none;
    transition: opacity 300ms ease;
  }
  .is-main .polaroid-satin-bow { opacity: 1; }

  @media (max-width: 1080px) {
    --card-back-left: translate3d(-17px, 7px, 0) rotate(-2.8deg) scale(0.965);
    --card-back-right: translate3d(17px, 13px, 0) rotate(10.5deg) scale(0.955);

    .polaroid-entrance-shell {
      width: clamp(256px, 34vw, 368px);
    }
  }

  @media (max-width: 767px) {
    --card-front: translate3d(0, 0, 0) rotate(4.5deg) scale(1);
    --card-back-left: translate3d(-13px, 6px, 0) rotate(-2.4deg) scale(0.968);
    --card-back-right: translate3d(13px, 11px, 0) rotate(8.5deg) scale(0.958);

    .polaroid-entrance-shell {
      width: min(69vw, 316px);
    }

    .polaroid-tilt-shell {
      transform: none !important;
    }

    .polaroid-card {
      padding: 10px 10px 42px;
    }

    .polaroid-caption {
      left: 14px;
      bottom: 10px;
      font-size: clamp(16px, 4.4vw, 20px);
    }

  }

  @media (max-width: 375px) {
    .polaroid-entrance-shell {
      width: min(71vw, 268px);
    }

    .polaroid-card {
      padding: 8px 8px 38px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .polaroid-entrance-shell,
    .polaroid-satin-bow,
    .polaroid-card,
    .polaroid-tilt-shell {
      transition: none !important;
      animation: none !important;
    }

    .polaroid-entrance-shell {
      opacity: 1 !important;
      transform: none !important;
    }



    .role-front {
      z-index: 4;
      opacity: 1 !important;
      visibility: visible !important;
      transform: var(--card-front) !important;
    }

    .role-back-left {
      z-index: 2;
      opacity: 1 !important;
      visibility: visible !important;
      transform: var(--card-back-left) !important;
    }

    .role-back-right {
      z-index: 1;
      opacity: 1 !important;
      visibility: visible !important;
      transform: var(--card-back-right) !important;
    }
  }
`;

type StackedPhotoCarouselProps = {
  photos?: readonly StackedPhoto[];
  isActive?: boolean;
  entering?: boolean;
};

export default function StackedPhotoCarousel({
  photos = WELCOME_PHOTOS,
  isActive = true,
  entering = false
}: StackedPhotoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  const transitionLock = useRef(false);
  const transitionTimer = useRef<number | null>(null);
  const decodeCache = useRef(new Map<string, Promise<void>>());
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const tiltFrame = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const tiltShellRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  const normalizedPhotos = useMemo(
    () => (photos.length > 0 ? photos : WELCOME_PHOTOS),
    [photos]
  );

  const decodePhoto = useCallback((photo: StackedPhoto) => {
    const cacheKey = `${photo.id}:${photo.src}`;
    const cached = decodeCache.current.get(cacheKey);
    if (cached) return cached;

    const image = new Image();
    image.src = photo.src;
    const decoding = image.decode().catch((error: unknown) => {
      decodeCache.current.delete(cacheKey);
      throw error;
    });
    decodeCache.current.set(cacheKey, decoding);
    return decoding;
  }, []);

  const photoSignature = normalizedPhotos
    .map((photo) => `${photo.id}:${photo.src}`)
    .join("|");

  useEffect(() => {
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
    }
    transitionLock.current = false;
    activeIndexRef.current = 0;
    setActiveIndex(0);
    setTransition(null);
  }, [photoSignature]);

  const changeTo = useCallback(
    async (nextIndex: number, direction: TransitionDirection = 1) => {
      const count = normalizedPhotos.length;
      if (
        !isActive ||
        count < 2 ||
        transitionLock.current ||
        nextIndex === activeIndexRef.current
      ) {
        return;
      }

      const nextPhoto = normalizedPhotos[nextIndex];
      if (!nextPhoto) return;

      transitionLock.current = true;
      try {
        await decodePhoto(nextPhoto);
      } catch (error) {
        transitionLock.current = false;
        console.error(
          `Unable to prepare carousel photo "${nextPhoto.id}".`,
          error
        );
        return;
      }

      if (!isMounted.current) {
        transitionLock.current = false;
        return;
      }

      const previousIndex = activeIndexRef.current;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);

      if (isReducedMotion) {
        setTransition(null);
        transitionLock.current = false;
        return;
      }

      setTransition({
        fromIndex: previousIndex,
        toIndex: nextIndex,
        direction
      });
      transitionTimer.current = window.setTimeout(() => {
        setTransition(null);
        transitionTimer.current = null;
        transitionLock.current = false;
      }, FLIP_DURATION_MS);
    },
    [decodePhoto, isActive, isReducedMotion, normalizedPhotos]
  );

  useEffect(() => {
    if (normalizedPhotos.length < 2) return;
    const nextPhoto =
      normalizedPhotos[(activeIndex + 1) % normalizedPhotos.length];
    if (!nextPhoto) return;
    void decodePhoto(nextPhoto).catch(() => {
      // Ignore preload decode warning; changeTo handles errors cleanly.
    });
  }, [activeIndex, decodePhoto, normalizedPhotos]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (transitionTimer.current !== null) {
        window.clearTimeout(transitionTimer.current);
      }
      if (tiltFrame.current !== null) {
        window.cancelAnimationFrame(tiltFrame.current);
      }
    };
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(carousel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () =>
      setIsDocumentVisible(document.visibilityState === "visible");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    const updatePreferences = () => {
      setIsReducedMotion(motionQuery.matches);
      setCanHoverTilt(hoverQuery.matches && !motionQuery.matches);
    };

    updateVisibility();
    updatePreferences();

    document.addEventListener("visibilitychange", updateVisibility);
    motionQuery.addEventListener("change", updatePreferences);
    hoverQuery.addEventListener("change", updatePreferences);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      motionQuery.removeEventListener("change", updatePreferences);
      hoverQuery.removeEventListener("change", updatePreferences);
    };
  }, []);

  const resetTilt = useCallback(() => {
    if (tiltFrame.current !== null) {
      window.cancelAnimationFrame(tiltFrame.current);
      tiltFrame.current = null;
    }
    const shell = tiltShellRef.current;
    if (!shell) return;
    shell.style.setProperty("--tilt-x", "0deg");
    shell.style.setProperty("--tilt-y", "0deg");
  }, []);

  const handleMouseMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!isActive || !canHoverTilt || event.pointerType !== "mouse") return;
      const shell = tiltShellRef.current;
      if (!shell) return;

      const rect = shell.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      const clampedX = Math.max(-1, Math.min(1, normX));
      const clampedY = Math.max(-1, Math.min(1, normY));
      const tiltX = (clampedX * 2.4).toFixed(2);
      const tiltY = (-clampedY * 2.2).toFixed(2);

      if (tiltFrame.current !== null) {
        window.cancelAnimationFrame(tiltFrame.current);
      }
      tiltFrame.current = window.requestAnimationFrame(() => {
        tiltFrame.current = null;
        shell.style.setProperty("--tilt-x", `${tiltX}deg`);
        shell.style.setProperty("--tilt-y", `${tiltY}deg`);
      });
    },
    [canHoverTilt, isActive]
  );

  const shouldAutoplay =
    isActive &&
    isInView &&
    isDocumentVisible &&
    !isHovered &&
    !isFocused &&
    !isInteracting &&
    !isReducedMotion &&
    normalizedPhotos.length > 1;

  useEffect(() => {
    if (!shouldAutoplay || transition) return;
    const timer = window.setTimeout(() => {
      void changeTo((activeIndexRef.current + 1) % normalizedPhotos.length, 1);
    }, PHOTO_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [changeTo, normalizedPhotos.length, shouldAutoplay, transition]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        void changeTo(
          (activeIndexRef.current + 1) % normalizedPhotos.length,
          1
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        void changeTo(
          (activeIndexRef.current - 1 + normalizedPhotos.length) %
            normalizedPhotos.length,
          -1
        );
      }
    },
    [changeTo, normalizedPhotos.length]
  );

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") {
        pointerStart.current = { x: event.clientX, y: event.clientY };
      }
      setIsInteracting(true);
    },
    []
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = pointerStart.current;
      pointerStart.current = null;
      setIsInteracting(false);

      if (!start) return;
      const deltaX = event.clientX - start.x;
      const deltaY = event.clientY - start.y;
      if (Math.abs(deltaX) < 36 || Math.abs(deltaX) <= Math.abs(deltaY)) {
        return;
      }

      const direction: TransitionDirection = deltaX < 0 ? 1 : -1;
      void changeTo(
        (activeIndexRef.current + direction + normalizedPhotos.length) %
          normalizedPhotos.length,
        direction
      );
    },
    [changeTo, normalizedPhotos.length]
  );

  const count = normalizedPhotos.length;
  const safeActiveIndex = activeIndex < count ? activeIndex : 0;

  return (
    <Carousel
      data-photo-carousel
      data-intro={entering}
      data-count={count}
      data-flipping={Boolean(transition)}
      ref={carouselRef}
      role="region"
      aria-label="Album ảnh cưới Polaroid của Hùng Anh và Mỹ Xinh"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(canHoverTilt)}
      onMouseLeave={() => {
        setIsHovered(false);
        resetTilt();
      }}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        const nextFocused = event.relatedTarget;
        if (
          !(nextFocused instanceof Node) ||
          !event.currentTarget.contains(nextFocused)
        ) {
          setIsFocused(false);
        }
      }}
      onPointerMove={handleMouseMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStart.current = null;
        setIsInteracting(false);
        resetTilt();
      }}
    >
      <div className="polaroid-entrance-shell">
        <div className="polaroid-tilt-shell" ref={tiltShellRef} aria-live="off">
          {normalizedPhotos.map((photo, index) => {
            const rank = (index - safeActiveIndex + count) % count;
            let role: CardRole =
              rank === 0
                ? "front"
                : rank === 1
                  ? "back-left"
                  : rank === 2
                    ? "back-right"
                    : "hidden";

            if (transition) {
              if (transition.direction === 1) {
                if (index === transition.fromIndex) {
                  role = count <= 3 ? "leaving-forward" : "leaving-deep";
                } else if (index === transition.toIndex) {
                  role = "advancing-forward";
                } else if (rank === 1 && count >= 3) {
                  role = "shifting-forward";
                } else if (rank === 2 && count >= 4) {
                  role = "emerging-forward";
                }
              } else {
                if (index === transition.toIndex) {
                  role = "entering-backward";
                } else if (index === transition.fromIndex) {
                  role = "receding-backward";
                } else if (rank === 2 && count >= 3) {
                  role = "shifting-backward";
                }
              }
            }

            return (
              <PhotoCard
                key={`${photo.id}-${photo.src}`}
                photo={photo}
                role={role}
                isFront={index === safeActiveIndex}
              />
            );
          })}

        </div>
      </div>
    </Carousel>
  );
}
