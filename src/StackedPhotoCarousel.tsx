import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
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
    alt: "Anh and Xinh together on their wedding day",
    objectPosition: "center 36%",
  },
  {
    id: "wedding-hero",
    src: "/images/wedding-hero.webp",
    alt: "Anh and Xinh walking together",
    objectPosition: "center 42%",
  },
  {
    id: "wedding-staircase",
    src: "/images/wedding-staircase.webp",
    alt: "Anh and Xinh sharing a quiet moment",
    objectPosition: "center",
  },
];

type TransitionState = {
  fromIndex: number;
  toIndex: number;
};

type CardLayer = "front" | "second" | "third" | "hidden";

type PhotoCardProps = {
  photo: StackedPhoto;
  layer: CardLayer;
  stackLayer: CardLayer;
  isActive: boolean;
  isEntering: boolean;
  isLeaving: boolean;
};

const PhotoCard = memo(function PhotoCard({
  photo,
  layer,
  stackLayer,
  isActive,
  isEntering,
  isLeaving,
}: PhotoCardProps) {
  const classes = [
    "photo-card",
    `layer-${layer}`,
    `stack-${stackLayer}`,
    isEntering && "is-entering",
    isLeaving && "is-leaving",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} aria-hidden={!isActive}>
      <img
        src={photo.src}
        alt={photo.alt}
        draggable={false}
        loading={layer === "hidden" ? "lazy" : "eager"}
        decoding="async"
        style={{ objectPosition: photo.objectPosition }}
      />
    </div>
  );
});

const Carousel = styled.div`
  --photo-front: translate3d(0, 0, 0) rotate(2deg) scale(1);
  --photo-second: translate3d(-20px, 8px, 0) rotate(-5deg) scale(0.97);
  --photo-third: translate3d(20px, 12px, 0) rotate(5deg) scale(0.95);
  --photo-exit: translate3d(26px, 0, 0) rotate(4.5deg) scale(0.985);

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  outline: none;

  .photo-stage {
    position: relative;
    isolation: isolate;
    width: clamp(280px, 30vw, 480px);
    max-width: 100%;
    aspect-ratio: 3 / 4;
    margin: 0 auto;
    touch-action: pan-y;
  }

  .photo-card {
    position: absolute;
    inset: 0;
    padding: 10px;
    overflow: hidden;
    border: 1px solid rgba(95, 55, 45, 0.06);
    border-radius: 5px;
    background: #fff;
    box-shadow: 0 12px 35px rgba(74, 40, 30, 0.12);
    transform-origin: center;
    transition:
      transform 1100ms cubic-bezier(0.4, 0, 0.2, 1),
      opacity 260ms ease;
    pointer-events: none;

    img {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 2px;
      object-fit: cover;
    }
  }

  .layer-front {
    transform: var(--photo-front);
    opacity: 1;
    visibility: visible;
    will-change: transform, opacity;
  }

  .layer-second {
    transform: var(--photo-second);
    opacity: 1;
    visibility: visible;
    will-change: transform, opacity;
  }

  .layer-third {
    transform: var(--photo-third);
    opacity: 1;
    visibility: visible;
    will-change: transform, opacity;
  }

  .layer-hidden {
    transform: var(--photo-third);
    opacity: 0;
    visibility: hidden;
  }

  .stack-front {
    z-index: 3;
  }

  .stack-second {
    z-index: 2;
  }

  .stack-third {
    z-index: 1;
  }

  .stack-hidden {
    z-index: 0;
  }

  .is-entering {
    z-index: 4;
    visibility: visible;
    will-change: transform, opacity;
    animation: welcome-photo-enter 1100ms cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  .is-leaving {
    z-index: 3;
    visibility: visible;
    will-change: transform, opacity;
    animation: welcome-photo-leave 1100ms cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  @keyframes welcome-photo-enter {
    from {
      transform: var(--photo-second);
      opacity: 0;
    }
    to {
      transform: var(--photo-front);
      opacity: 1;
    }
  }

  @keyframes welcome-photo-leave {
    from {
      transform: var(--photo-front);
      opacity: 1;
    }
    to {
      transform: var(--photo-exit);
      opacity: 0;
    }
  }

  .pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 8px;
    margin-top: 24px;
  }

  .pagination button {
    display: grid;
    width: 8px;
    height: 8px;
    padding: 0;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
  }

  .pagination button::before {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c9a5a5;
    content: "";
    transition: transform 180ms ease;
  }

  .pagination button[aria-current="true"]::before {
    background: #801b29;
    transform: scale(1.3333);
  }

  .pagination button:focus-visible {
    outline: 1px solid #801b29;
    outline-offset: 4px;
  }

  .autoplay-toggle {
    position: absolute;
    top: 0;
    left: 50%;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    transform: translateX(-50%);
  }

  .autoplay-toggle:focus-visible {
    z-index: 5;
    top: calc(100% + 4px);
    width: max-content;
    height: auto;
    padding: 6px 10px;
    overflow: visible;
    border: 1px solid #c9a5a5;
    border-radius: 2px;
    background: #fffaf7;
    color: #801b29;
    clip-path: none;
    font: 500 14px/1.3 "Cormorant Garamond", serif;
    transform: translateX(-50%);
  }

  @media (max-width: 1024px) {
    --photo-second: translate3d(-16px, 7px, 0) rotate(-4deg) scale(0.97);
    --photo-third: translate3d(16px, 10px, 0) rotate(4deg) scale(0.95);
  }

  @media (max-width: 760px) {
    --photo-second: translate3d(-12px, 6px, 0) rotate(-3.5deg) scale(0.97);
    --photo-third: translate3d(12px, 9px, 0) rotate(3.5deg) scale(0.95);
    --photo-exit: translate3d(22px, 0, 0) rotate(4.5deg) scale(0.985);

    .photo-stage {
      width: min(80vw, 380px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .photo-card {
      transition: none;
    }

    .is-entering,
    .is-leaving {
      animation-duration: 1ms;
    }
  }
`;

type StackedPhotoCarouselProps = {
  photos?: readonly StackedPhoto[];
  isActive?: boolean;
};

export default function StackedPhotoCarousel({
  photos = WELCOME_PHOTOS,
  isActive = true,
}: StackedPhotoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const activeIndexRef = useRef(activeIndex);
  const transitionLock = useRef(false);
  const transitionTimer = useRef<number | null>(null);
  const decodeCache = useRef(new Map<string, Promise<void>>());
  const pointerStartX = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  const decodePhoto = useCallback((photo: StackedPhoto) => {
    const cached = decodeCache.current.get(photo.id);
    if (cached) return cached;

    const image = new Image();
    image.src = photo.src;
    const decoding = image.decode().catch((error: unknown) => {
      decodeCache.current.delete(photo.id);
      throw error;
    });
    decodeCache.current.set(photo.id, decoding);
    return decoding;
  }, []);

  const changeTo = useCallback(
    async (nextIndex: number) => {
      if (
        photos.length < 2 ||
        transitionLock.current ||
        nextIndex === activeIndexRef.current
      ) {
        return;
      }

      const nextPhoto = photos[nextIndex];
      if (!nextPhoto) return;

      transitionLock.current = true;
      try {
        await decodePhoto(nextPhoto);
      } catch (error) {
        transitionLock.current = false;
        console.error(`Unable to prepare carousel photo "${nextPhoto.id}".`, error);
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

      setTransition({ fromIndex: previousIndex, toIndex: nextIndex });
      transitionTimer.current = window.setTimeout(() => {
        setTransition(null);
        transitionTimer.current = null;
        transitionLock.current = false;
      }, 1100);
    },
    [decodePhoto, isReducedMotion, photos],
  );

  useEffect(() => {
    if (photos.length < 2) return;
    const nextPhoto = photos[(activeIndex + 1) % photos.length];
    if (!nextPhoto) return;

    void decodePhoto(nextPhoto).catch((error: unknown) => {
      console.error(`Unable to preload carousel photo "${nextPhoto.id}".`, error);
    });
  }, [activeIndex, decodePhoto, photos]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (transitionTimer.current !== null) {
        window.clearTimeout(transitionTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(carousel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () =>
      setIsDocumentVisible(document.visibilityState === "visible");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setIsReducedMotion(motionPreference.matches);

    document.addEventListener("visibilitychange", updateVisibility);
    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  const shouldAutoplay =
    isActive &&
    isInView &&
    isDocumentVisible &&
    !isHovered &&
    !isFocused &&
    !isInteracting &&
    !userPaused &&
    !isReducedMotion &&
    photos.length > 1;

  useEffect(() => {
    if (!shouldAutoplay) return;
    const intervalId = window.setInterval(() => {
      void changeTo((activeIndexRef.current + 1) % photos.length);
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [changeTo, photos.length, shouldAutoplay]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        void changeTo((activeIndexRef.current + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        void changeTo(
          (activeIndexRef.current - 1 + photos.length) % photos.length,
        );
      }
    },
    [changeTo, photos.length],
  );

  const handlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      pointerStartX.current = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setIsInteracting(true);
  }, []);

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const startX = pointerStartX.current;
      pointerStartX.current = null;
      setIsInteracting(false);
      if (startX === null || Math.abs(event.clientX - startX) < 40) return;

      const direction = event.clientX < startX ? 1 : -1;
      void changeTo(
        (activeIndexRef.current + direction + photos.length) % photos.length,
      );
    },
    [changeTo, photos.length],
  );

  const transitionIndices = transition
    ? new Set([
        transition.fromIndex,
        transition.toIndex,
        (transition.toIndex + 1) % photos.length,
      ])
    : null;

  return (
    <Carousel
      data-photo-carousel
      ref={carouselRef}
      aria-label="Wedding photographs"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        const nextFocusedElement = event.relatedTarget;
        if (
          !(nextFocusedElement instanceof Node) ||
          !event.currentTarget.contains(nextFocusedElement)
        ) {
          setIsFocused(false);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStartX.current = null;
        setIsInteracting(false);
      }}
    >
      <div className="photo-stage" aria-live="off">
        {photos.map((photo, index) => {
          const rank = (index - activeIndex + photos.length) % photos.length;
          const previousRank = transition
            ? (index - transition.fromIndex + photos.length) % photos.length
            : rank;
          const isTransitionVisible =
            transitionIndices?.has(index) ?? rank < 3;
          const layer: CardLayer = !isTransitionVisible
            ? "hidden"
            : rank === 0
              ? "front"
              : rank === 1
                ? "second"
                : "third";
          const stackRank =
            transition &&
            index !== transition.fromIndex &&
            index !== transition.toIndex &&
            previousRank < 3
              ? previousRank
              : rank;
          const stackLayer: CardLayer =
            stackRank === 0
              ? "front"
              : stackRank === 1
                ? "second"
                : stackRank < 3
                  ? "third"
                  : "hidden";

          return (
            <PhotoCard
              key={photo.id}
              photo={photo}
              layer={layer}
              stackLayer={stackLayer}
              isActive={index === activeIndex}
              isEntering={transition?.toIndex === index}
              isLeaving={transition?.fromIndex === index}
            />
          );
        })}
      </div>

      {photos.length > 1 && (
        <div className="pagination" role="group" aria-label="Choose a wedding photo">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              aria-label={`Show photo ${index + 1} of ${photos.length}`}
              aria-current={index === activeIndex}
              onClick={() => void changeTo(index)}
            />
          ))}
        </div>
      )}

      {photos.length > 1 && (
        <button
          type="button"
          className="autoplay-toggle"
          aria-pressed={userPaused}
          onClick={() => setUserPaused((paused) => !paused)}
        >
          {userPaused ? "Resume automatic photo rotation" : "Pause automatic photo rotation"}
        </button>
      )}
    </Carousel>
  );
}
