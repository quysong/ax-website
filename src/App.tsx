import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent
} from "react";
import { styled } from "styled-components";
import {
  CalendarDays,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX
} from "lucide-react";
import { useHeroHandwriting } from "./hero-handwriting";
import { HeroRosePetals } from "./HeroRosePetals";
import {
  albumSlotIds,
  retroSlotIds,
  storyLeftSlotIds,
  storyRightSlotIds,
  type AlbumSlotId,
  type ImageSlotId,
  type RetroSlotId,
  type StoryLeftSlotId,
  type StoryRightSlotId
} from "./image-slots";
import type { MusicTrack } from "./music";
import StackedPhotoCarousel, {
  WELCOME_PHOTOS,
  type StackedPhoto
} from "./StackedPhotoCarousel";
import OurStorySection from "./OurStorySection";
import WeddingGalleryAlbum from "./WeddingGalleryAlbum";
import WeddingDaySection from "./WeddingDaySection";
import WeddingCeremony from "./WeddingCeremony";
import {
  DEFAULT_WEDDING_GIFT,
  normalizeAlbumConfig,
  normalizeAlbumOrder,
  normalizeGiftConfig,
  normalizeHttpsUrl,
  normalizeRetroOrder,
  normalizeStory,
  normalizeStoryLeftOrder,
  normalizeStoryRightOrder,
  type AlbumConfig,
  type StoryConfig,
  type WeddingGiftConfig
} from "./wedding-config";
import {
  RsvpSection,
  SaveTheDateSection,
  ThankYouSection,
  WEDDING_EVENT,
  WeddingGiftSection,
  WishesSection
} from "./WeddingSections";
type HeartParticleStyle = CSSProperties & {
  "--heart-size": string;
  "--drift-x": string;
  "--rise-y": string;
  "--rotation": string;
  "--delay": string;
};
const HEART_PARTICLES = [
  {
    id: "heart-1",
    left: 45,
    top: 56,
    driftX: -54,
    riseY: -126,
    rotation: -16,
    delay: 280,
    size: 12,
    color: "#801524",
    filled: false
  },
  {
    id: "heart-2",
    left: 55,
    top: 57,
    driftX: 58,
    riseY: -138,
    rotation: 18,
    delay: 310,
    size: 14,
    color: "#C47882",
    filled: true
  },
  {
    id: "heart-3",
    left: 48,
    top: 61,
    driftX: -92,
    riseY: -104,
    rotation: -22,
    delay: 340,
    size: 9,
    color: "#E8B4B8",
    filled: false
  },
  {
    id: "heart-4",
    left: 52,
    top: 60,
    driftX: 88,
    riseY: -112,
    rotation: 20,
    delay: 370,
    size: 16,
    color: "#801524",
    filled: true
  },
  {
    id: "heart-5",
    left: 43,
    top: 59,
    driftX: -104,
    riseY: -154,
    rotation: -18,
    delay: 400,
    size: 18,
    color: "#C47882",
    filled: false
  },
  {
    id: "heart-6",
    left: 57,
    top: 58,
    driftX: 102,
    riseY: -158,
    rotation: 24,
    delay: 430,
    size: 11,
    color: "#E8B4B8",
    filled: true
  },
  {
    id: "heart-7",
    left: 49,
    top: 64,
    driftX: -42,
    riseY: -176,
    rotation: 12,
    delay: 460,
    size: 8,
    color: "#801524",
    filled: false
  },
  {
    id: "heart-8",
    left: 51,
    top: 64,
    driftX: 46,
    riseY: -180,
    rotation: -12,
    delay: 490,
    size: 15,
    color: "#C47882",
    filled: true
  },
  {
    id: "heart-9",
    left: 42,
    top: 54,
    driftX: -128,
    riseY: -82,
    rotation: 16,
    delay: 520,
    size: 10,
    color: "#E8B4B8",
    filled: true
  },
  {
    id: "heart-10",
    left: 58,
    top: 54,
    driftX: 126,
    riseY: -88,
    rotation: -20,
    delay: 550,
    size: 13,
    color: "#801524",
    filled: false
  },
  {
    id: "heart-11",
    left: 46,
    top: 66,
    driftX: -70,
    riseY: -120,
    rotation: -14,
    delay: 580,
    size: 17,
    color: "#C47882",
    filled: true
  },
  {
    id: "heart-12",
    left: 54,
    top: 66,
    driftX: 74,
    riseY: -132,
    rotation: 14,
    delay: 610,
    size: 10,
    color: "#E8B4B8",
    filled: false
  }
] as const;
const DEFAULT_HERO_BACKGROUND = "/images/hero-silk-background.webp";
const HERO_WELCOME_TEXT = "THE WEDDING OF";
const HERO_DISPLAY_DATE = WEDDING_EVENT.displayDateShort
  .split(".")
  .map((segment) => segment.trim())
  .join(" . ");

type PublicWeddingPayload = {
  images: Partial<Record<ImageSlotId, string>>;
  heroBackgroundDesktop: string;
  heroBackgroundMobile: string;
  retroOrder: RetroSlotId[];
  story: StoryConfig;
  storyLeftOrder: StoryLeftSlotId[];
  storyRightOrder: StoryRightSlotId[];
  albumOrder: AlbumSlotId[];
  album: AlbumConfig;
  gift: WeddingGiftConfig;
};

let managedWeddingRequest: Promise<PublicWeddingPayload> | undefined;

function loadManagedWeddingState(): Promise<PublicWeddingPayload> {
  if (!managedWeddingRequest) {
    managedWeddingRequest = fetch("/api/images", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Image list request failed (${response.status}).`);
        }
        const result = (await response.json()) as {
          images?: Partial<Record<ImageSlotId, string>>;
          config?: {
            heroBackgroundDesktop?: unknown;
            heroBackgroundMobile?: unknown;
            retroOrder?: unknown;
            story?: unknown;
            storyLeftOrder?: unknown;
            storyRightOrder?: unknown;
            albumOrder?: unknown;
            album?: unknown;
            gift?: unknown;
          };
        };
        const images = result.images ?? {};
        return {
          images,
          heroBackgroundDesktop:
            normalizeHttpsUrl(result.config?.heroBackgroundDesktop) ||
            normalizeHttpsUrl(images["bg-hero-desktop"]),
          heroBackgroundMobile:
            normalizeHttpsUrl(result.config?.heroBackgroundMobile) ||
            normalizeHttpsUrl(images["bg-hero-mobile"]),
          retroOrder: normalizeRetroOrder(result.config?.retroOrder),
          story: normalizeStory(result.config?.story),
          storyLeftOrder: normalizeStoryLeftOrder(
            result.config?.storyLeftOrder
          ),
          storyRightOrder: normalizeStoryRightOrder(
            result.config?.storyRightOrder
          ),
          albumOrder: normalizeAlbumOrder(result.config?.albumOrder),
          album: normalizeAlbumConfig(result.config?.album),
          gift: normalizeGiftConfig(result.config?.gift)
        };
      })
      .catch((error: unknown) => {
        managedWeddingRequest = undefined;
        throw error;
      });
  }
  return managedWeddingRequest;
}
const Page = styled.main<{ $locked: boolean }>`
  overflow-x: clip;
  background: var(--wedding-section-bg);
  height: ${({ $locked }) => ($locked ? "100vh" : "auto")};
  overflow-y: ${({ $locked }) => ($locked ? "hidden" : "visible")};
  @supports (height: 100svh) {
    height: ${({ $locked }) => ($locked ? "100svh" : "auto")};
  }
`;
function Envelope({
  onOpen,
  onStartMusic,
  imageUrls
}: {
  onOpen: () => void;
  onStartMusic: () => void;
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const openingTimer = useRef<number | null>(null);
  const envelopeUrl = imageUrls["opening-envelope"];
  const waxSealUrl = imageUrls["opening-wax-seal"];
  const invitationPhoto = imageUrls.hero ?? imageUrls["gallery-1"];
  const startOpening = () => {
    setOpening(true);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 2250;
    openingTimer.current = window.setTimeout(() => {
      openingTimer.current = null;
      onOpen();
    }, delay);
  };
  useEffect(
    () => () => {
      if (openingTimer.current !== null) {
        window.clearTimeout(openingTimer.current);
      }
    },
    []
  );
  const open = () => {
    if (openingRef.current) return;
    openingRef.current = true;
    onStartMusic();
    startOpening();
  };
  return (
    <Intro
      className={opening ? "wedding-envelope opening" : "wedding-envelope"}
      $backgroundUrl={imageUrls["opening-background"]}
    >
      <IntroTop>
        <div className="header-label">
          <span>THE WEDDING INVITATION</span>
        </div>
        <svg className="tiny-star" viewBox="0 0 32 40" aria-hidden="true">
          <path d="M16 1c1.6 10.1 3.8 15.1 14 19-10.2 1.7-12.7 5.2-14 19C14.3 25.2 11.7 21.7 2 20 12.2 16.1 14.4 11.1 16 1Z" />
        </svg>
      </IntroTop>
      <IntroCenter>
        <h1 className="couple-heading">
          <span>Hùng Anh</span>
          <Heart aria-hidden="true" />
          <span>Mỹ Xinh</span>
        </h1>
        <EnvelopeWrap
          className={opening ? "opening" : ""}
          role="button"
          tabIndex={opening ? -1 : 0}
          aria-label="Mở thiệp cưới của Hùng Anh và Mỹ Xinh"
          aria-expanded={opening}
          aria-disabled={opening}
          onClick={open}
          onKeyDown={(event) => {
            if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
              event.preventDefault();
              open();
            }
          }}
        >
          <EnvelopeArtwork>
            <EnvelopeBack />
            <InvitationRevealClip>
              <InvitationComposition>
                <WeddingPhotoFrame>
                  {invitationPhoto ? (
                    <img
                      src={invitationPhoto}
                      alt="Ảnh cưới của Hùng Anh và Mỹ Xinh"
                      draggable={false}
                    />
                  ) : (
                    <WeddingPhotoPlaceholder
                      viewBox="0 0 420 620"
                      role="img"
                      aria-label="Minh họa ảnh cưới thay thế cho ảnh thật"
                    >
                      <defs>
                        <linearGradient id="portrait-wall" x2="0" y2="1">
                          <stop stopColor="#d7d4dc" />
                          <stop offset="1" stopColor="#f3ece7" />
                        </linearGradient>
                        <linearGradient id="portrait-gown" x2=".8" y2="1">
                          <stop stopColor="#fffefa" />
                          <stop offset="1" stopColor="#ded5ce" />
                        </linearGradient>
                        <linearGradient id="portrait-suit" x2="1" y2="1">
                          <stop stopColor="#3c3540" />
                          <stop offset="1" stopColor="#171c24" />
                        </linearGradient>
                      </defs>
                      <rect
                        width="420"
                        height="620"
                        fill="url(#portrait-wall)"
                      />
                      <path
                        d="M35 568V254a175 175 0 0 1 350 0v314Z"
                        fill="#e9e3e1"
                        opacity=".72"
                      />
                      <path
                        d="M56 568V260a154 154 0 0 1 308 0v308Z"
                        fill="#dedbe0"
                        opacity=".58"
                      />
                      <ellipse
                        cx="215"
                        cy="571"
                        rx="163"
                        ry="25"
                        fill="#827b7c"
                        opacity=".2"
                      />
                      <path
                        d="M128 272c-17 1-27 17-28 37-1 22 8 39 22 43l29-5c18-14 20-48 5-66-8-9-18-12-28-9Z"
                        fill="#433139"
                      />
                      <circle cx="143" cy="247" r="23" fill="#e6c6b5" />
                      <path
                        d="M121 245c0-26 15-39 34-34 16 4 22 20 17 37-6-4-10-12-12-21-9 13-21 19-39 18Z"
                        fill="#33262a"
                      />
                      <path
                        d="M132 270c-17 2-29 12-34 31l-13 57 29 10 18-40 7 28-37 207c35 29 83 32 119 3l-43-214 8-29 22 39 28-13-28-57c-8-17-23-23-42-23l-18 17-18-16Z"
                        fill="url(#portrait-gown)"
                      />
                      <path
                        d="M103 301c-8 12-12 30-10 48l-24 60c-4 9 2 17 11 15l41-62 13-46M205 302c14 9 26 19 39 29l27 2c8 2 10 12 3 16l-37 4c-9 0-19-6-29-12l-26-18"
                        fill="none"
                        stroke="#e6c6b5"
                        strokeLinecap="round"
                        strokeWidth="13"
                      />
                      <circle cx="286" cy="239" r="23" fill="#c8957c" />
                      <path
                        d="M263 238c0-23 13-37 31-35 13 1 22 11 22 26-11-3-19-9-23-17-7 11-17 19-30 20Z"
                        fill="#211e22"
                      />
                      <path
                        d="M269 264h34l22 17 22 178-18 128h-39l-2-118-14 118h-39l9-136 9-151Z"
                        fill="url(#portrait-suit)"
                      />
                      <path d="m271 272 15 22 15-22-12 78Z" fill="#f3ece4" />
                      <path d="m284 292 8 4-5 41-8-1Z" fill="#7c3440" />
                      <path
                        d="M266 294c-16 7-29 19-42 33l-19-1c-9 1-12-10-4-14l26-8 24-29M328 296c10 22 11 51 3 78l-8 31c-2 10-14 9-16 0l4-45-11-52"
                        fill="none"
                        stroke="#c8957c"
                        strokeLinecap="round"
                        strokeWidth="13"
                      />
                      <path
                        d="M203 324c8-6 15-7 22-4"
                        fill="none"
                        stroke="#e6c6b5"
                        strokeLinecap="round"
                        strokeWidth="8"
                      />
                    </WeddingPhotoPlaceholder>
                  )}
                </WeddingPhotoFrame>
              </InvitationComposition>
            </InvitationRevealClip>
            <EnvelopeSideFlap $side="left" $src={envelopeUrl} />
            <EnvelopeSideFlap $side="right" $src={envelopeUrl} />
            <EnvelopeFront $src={envelopeUrl} />
            {envelopeUrl && (
              <EnvelopeClosed
                src={envelopeUrl}
                width={1074}
                height={676}
                crossOrigin="anonymous"
                loading="eager"
                decoding="async"
                draggable={false}
                alt=""
              />
            )}
            <EnvelopeFlapGroup>
              <EnvelopeFlap $src={envelopeUrl} />
            </EnvelopeFlapGroup>
            <Wax
              className="wax-seal"
              $hasImage={Boolean(waxSealUrl)}
              aria-hidden="true"
            >
              {waxSealUrl ? (
                <img
                  src={waxSealUrl}
                  alt=""
                  width={204}
                  height={204}
                  loading="eager"
                  draggable={false}
                />
              ) : (
                <>
                  <span>A</span>
                  <span>X</span>
                </>
              )}
            </Wax>
          </EnvelopeArtwork>
          {opening && (
            <div className="heart-particles" aria-hidden="true">
              {HEART_PARTICLES.map((particle) => {
                const style: HeartParticleStyle = {
                  left: `${particle.left}%`,
                  top: `${particle.top}%`,
                  "--heart-size": `${particle.size}px`,
                  "--drift-x": `${particle.driftX}px`,
                  "--rise-y": `${particle.riseY}px`,
                  "--rotation": `${particle.rotation}deg`,
                  "--delay": `${particle.delay}ms`,
                  color: particle.color
                };
                return (
                  <Heart
                    key={particle.id}
                    className={
                      particle.filled
                        ? "heart-particle filled"
                        : "heart-particle"
                    }
                    style={style}
                  />
                );
              })}
            </div>
          )}
        </EnvelopeWrap>
        <div className="opening-instruction">
          <p>CHẠM VÀO CON TEM ĐỂ MỞ THIỆP</p>
        </div>
        <div className="wedding-details">
          <div className="detail-date">
            <CalendarDays aria-hidden="true" />
            <span>14.03.2027</span>
          </div>
          <span className="detail-divider" aria-hidden="true" />
          <div className="detail-venue">
            <MapPin aria-hidden="true" />
            <span>DIAMOND PLACE 3</span>
          </div>
        </div>
      </IntroCenter>
    </Intro>
  );
}
function MusicPlayer({
  startRef,
}: {
  startRef: React.MutableRefObject<() => void>;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [tracks, setTracks] = useState<Pick<MusicTrack, "url" | "title">[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    void fetch("/api/music")
      .then(async (response) => {
        if (!response.ok)
          throw new Error(`Music list request failed (${response.status}).`);
        const result = (await response.json()) as {
          tracks?: Pick<MusicTrack, "url" | "title">[];
        };
        if (mounted && Array.isArray(result.tracks) && result.tracks.length) {
          setTracks(result.tracks);
        }
      })
      .catch((error: unknown) =>
        console.error("Could not load wedding music.", error)
      );
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const track = tracks[activeIndex];
    if (!audio || !track) return;
    if (audio.src !== track.url) {
      audio.src = track.url;
      audio.load();
    }
  }, [tracks, activeIndex]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    startRef.current = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!tracks.length) {
        setMessage("Đang tải nhạc. Chạm nút phát để thử lại.");
        return;
      }
      void audio.play().catch(() => {
        setIsPlaying(false);
        setMessage("Trình duyệt cần bạn chạm nút phát để nghe nhạc.");
      });
    };
    return () => { startRef.current = () => {}; };
  }, [startRef, tracks]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !tracks.length) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
      setMessage("");
    } catch {
      setMessage("Trình duyệt cần bạn chạm nút phát để nghe nhạc.");
    }
  }

  if (!tracks.length) return <audio ref={audioRef} preload="none" />;
  return (
    <MusicWidget>
      <audio
        ref={audioRef}
        preload="none"
        loop={tracks.length === 1}
        onPlay={() => { setIsPlaying(true); setMessage(""); }}
        onPause={() => setIsPlaying(false)}
        onVolumeChange={(event) => setIsMuted(event.currentTarget.muted)}
        onEnded={() => {
          if (tracks.length < 2) return;
          const nextIndex = (activeIndex + 1) % tracks.length;
          setActiveIndex(nextIndex);
          const audio = audioRef.current;
          if (!audio) return;
          audio.src = tracks[nextIndex].url;
          audio.load();
          void audio.play().catch(() => {
            setIsPlaying(false);
            setMessage("Trình duyệt cần bạn chạm nút phát để nghe nhạc.");
          });
        }}
        onError={() => {
          setIsPlaying(false);
          setMessage("Không phát được bài này. Hãy thử bài khác.");
        }}
      />
      {isOpen && (
        <div className="playlist" aria-label="Danh sách phát">
          <strong>Nhạc của chúng mình</strong>
          {tracks.map((track, index) => (
            <button
              key={track.url}
              type="button"
              className={index === activeIndex ? "active" : ""}
              onClick={() => setActiveIndex(index)}
            >
              <span>{track.title}</span>
              {index === activeIndex && <Music2 size={16} />}
            </button>
          ))}
          <button type="button" onClick={() => setIsMuted((muted) => !muted)}>
            {isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
          </button>
          {message && <small aria-live="polite">{message}</small>}
        </div>
      )}
      <button
        type="button"
        className="music-toggle"
        aria-label={isPlaying ? "Tạm dừng nhạc" : "Phát nhạc"}
        onClick={() => void togglePlayback()}
      >
        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
      <button
        type="button"
        className="playlist-toggle"
        aria-label={isOpen ? "Đóng danh sách phát" : "Mở danh sách phát"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Music2 size={17} />
      </button>
    </MusicWidget>
  );
}
export default function App({
  initialImageUrls = {},
  initialRetroOrder = [...retroSlotIds],
  initialStoryLeftOrder = [...storyLeftSlotIds],
  initialStoryRightOrder = [...storyRightSlotIds],
  initialAlbumOrder = [...albumSlotIds],
  initialGiftConfig = DEFAULT_WEDDING_GIFT
}: {
  initialImageUrls?: Partial<Record<ImageSlotId, string>>;
  initialRetroOrder?: RetroSlotId[];
  initialStoryLeftOrder?: StoryLeftSlotId[];
  initialStoryRightOrder?: StoryRightSlotId[];
  initialAlbumOrder?: AlbumSlotId[];
  initialGiftConfig?: WeddingGiftConfig;
}) {
  const [opened, setOpened] = useState(false);
  const musicStartRef = useRef<() => void>(() => {});
  const copyRef = useRef<HTMLDivElement>(null);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [imageUrls, setImageUrls] =
    useState<Partial<Record<ImageSlotId, string>>>(initialImageUrls);
  const [heroBackgroundDesktop, setHeroBackgroundDesktop] = useState<string>(
    () => normalizeHttpsUrl(initialImageUrls["bg-hero-desktop"])
  );
  const [heroBackgroundMobile, setHeroBackgroundMobile] = useState<string>(
    () => normalizeHttpsUrl(initialImageUrls["bg-hero-mobile"])
  );
  const [retroOrder, setRetroOrder] = useState<RetroSlotId[]>(
    normalizeRetroOrder(initialRetroOrder)
  );
  const [story, setStory] = useState(() => normalizeStory(null));
  const [storyLeftOrder, setStoryLeftOrder] = useState<StoryLeftSlotId[]>(
    normalizeStoryLeftOrder(initialStoryLeftOrder)
  );
  const [storyRightOrder, setStoryRightOrder] = useState<StoryRightSlotId[]>(
    normalizeStoryRightOrder(initialStoryRightOrder)
  );
  const [albumOrder, setAlbumOrder] = useState<AlbumSlotId[]>(
    normalizeAlbumOrder(initialAlbumOrder)
  );
  const [album, setAlbum] = useState<AlbumConfig>(() => normalizeAlbumConfig(null));
  const [giftConfig, setGiftConfig] = useState<WeddingGiftConfig>(
    normalizeGiftConfig(initialGiftConfig)
  );
  const phase = useHeroHandwriting(opened, copyRef, imageUrls["couple-quill"]);
  const contentRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;

    async function loadWeddingState() {
      try {
        const state = await loadManagedWeddingState();
        if (!active) return;
        setImageUrls(state.images);
        setHeroBackgroundDesktop(state.heroBackgroundDesktop);
        setHeroBackgroundMobile(state.heroBackgroundMobile);
        setRetroOrder(state.retroOrder);
        setStory(state.story);
        setStoryLeftOrder(state.storyLeftOrder);
        setStoryRightOrder(state.storyRightOrder);
        setAlbumOrder(state.albumOrder);
        setAlbum(state.album);
        setGiftConfig(state.gift);
        if (Object.keys(state.images).length > 0) {
          try {
            window.localStorage.setItem(
              "wedding-image-urls",
              JSON.stringify(state.images)
            );
          } catch (error) {
            console.warn("Could not cache wedding image URLs.", error);
          }
        }
      } catch (error) {
        console.error("Could not load wedding images.", error);
      }
    }

    void loadWeddingState();
    return () => {
      active = false;
    };
  }, []);

  const resolvedDesktopHeroBg =
    heroBackgroundDesktop ||
    normalizeHttpsUrl(imageUrls["bg-hero-desktop"]);
  const resolvedMobileHeroBg =
    heroBackgroundMobile ||
    normalizeHttpsUrl(imageUrls["bg-hero-mobile"]);

  const desktopHeroBgUrl = resolvedDesktopHeroBg || DEFAULT_HERO_BACKGROUND;
  const mobileHeroBgUrl =
    resolvedMobileHeroBg || resolvedDesktopHeroBg || DEFAULT_HERO_BACKGROUND;
  const hasCustomMobileHeroBg = Boolean(resolvedMobileHeroBg);

  useEffect(() => {
    const isMobileViewport = window.matchMedia("(max-width: 767px)").matches;
    const targetBgUrl = isMobileViewport ? mobileHeroBgUrl : desktopHeroBgUrl;
    if (!targetBgUrl) return;

    const preloadImg = new Image();
    preloadImg.decoding = "async";
    preloadImg.src = targetBgUrl;
    void preloadImg.decode?.().catch(() => {
      // Browser caches image stream even if decode resolves lazily.
    });
  }, [desktopHeroBgUrl, mobileHeroBgUrl]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const retroPhotos = useMemo<readonly StackedPhoto[]>(() => {
    const uploaded = retroOrder.flatMap((slotId, index) => {
      const src = imageUrls[slotId];
      if (!src) return [];
      return [
        {
          id: slotId,
          src,
          alt: `Ảnh cưới của Hùng Anh và Mỹ Xinh — ảnh ${index + 1}`,
          objectPosition: "center 30%"
        }
      ];
    });
    return uploaded.length > 0 ? uploaded : WELCOME_PHOTOS;
  }, [imageUrls, retroOrder]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    if (opened) {
      content.removeAttribute("inert");
    } else {
      content.setAttribute("inert", "");
    }
  }, [opened]);

  const ambientPaused = !opened || !isHeroInView || !isTabVisible;

  const handleScrollToCouple = (event: MouseEvent<HTMLAnchorElement>) => {
    const coupleSection = document.getElementById("couple");
    if (!coupleSection) return;
    event.preventDefault();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    coupleSection.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start"
    });
  };

  return (
    <Page $locked={!opened}>
      {!opened && (
        <Envelope
          imageUrls={imageUrls}
          onStartMusic={() => musicStartRef.current()}
          onOpen={() => {
            setOpened(true);
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
        />
      )}
      <div ref={contentRef}>
        <Hero
          id="top"
          ref={heroRef}
          data-phase={phase}
          data-ambient-paused={ambientPaused}
        >
          {/* Layer 1: Background configured from Admin */}
          <HeroBackgroundLayer
            className="hero-bg-layer"
            $desktopBg={desktopHeroBgUrl}
            $mobileBg={mobileHeroBgUrl}
            $hasCustomMobileBg={hasCustomMobileHeroBg}
            aria-hidden="true"
          />

          <HeroRosePetals paused={ambientPaused} />
          <div className="hero-layout">
            {/* Layer 3: Left text content and hand-drawn SVG ornaments */}
            <div className="hero-copy" ref={copyRef}>
              {imageUrls["couple-quill"] && (
                <img
                  className="hero-writing-pen"
                  src={imageUrls["couple-quill"]}
                  width={1536}
                  height={1024}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                />
              )}
              {/* 1. Hand-drawn bow SVG */}
              <svg
                className="hero-top-bow"
                viewBox="0 0 232 64"
                fill="none"
                aria-hidden="true"
              >
                <path
                  className="bow-stroke bow-loop-left"
                  pathLength={1}
                  d="M112.4 22.2C96.5 13.5 72.5 11.4 73.6 20.6C74.6 28.4 98.2 26.8 112.4 23.5"
                />
                <path
                  className="bow-stroke bow-crease-left"
                  pathLength={1}
                  d="M111.2 22.8C99.5 20.6 86.2 19.6 79.8 20.8"
                />
                <path
                  className="bow-stroke bow-loop-right"
                  pathLength={1}
                  d="M119.2 21.9C135.8 10.6 164.5 7.8 163.2 19.2C162 28.4 135.4 26.8 119.2 23.5"
                />
                <path
                  className="bow-stroke bow-crease-right"
                  pathLength={1}
                  d="M120.4 22.5C133.2 19.2 147.2 17.5 155.2 18.6"
                />
                <path
                  className="bow-stroke bow-tail-left"
                  pathLength={1}
                  d="M113 24.2C95.4 34.4 72.2 44.2 47.5 45.8C34.8 46.6 26.2 49.5 19.5 53.6"
                />
                <path
                  className="bow-stroke bow-tail-right"
                  pathLength={1}
                  d="M118.6 24.2C137.4 36.2 159.5 51.4 185.6 56.2C197.8 58.4 206.8 56.5 213.2 52.2"
                />
                <path
                  className="bow-stroke bow-knot"
                  pathLength={1}
                  d="M112.2 22.8C112.2 20.3 119.4 20.3 119.4 22.8C119.4 25.3 112.2 25.3 112.2 22.8Z"
                />
              </svg>

              {/* 2 & 3. THE WEDDING OF + soft fading horizontal line */}
              <div className="hero-welcome-block">
                <p className="hero-welcome">{HERO_WELCOME_TEXT}</p>
                <span className="hero-welcome-line" aria-hidden="true" />
              </div>

              {/* 4. Hùng Anh ♡ Mỹ Xinh */}
              <h1 className="hero-names">
                <span className="hero-name hero-name-groom">Hùng Anh</span>
                <span className="hero-heart-connector" aria-hidden="true">
                  <svg
                    className="hero-heart-svg"
                    viewBox="0 0 96 56"
                    fill="none"
                  >
                    <path
                      className="hero-heart-stroke"
                      pathLength={1}
                      d="M1.5 40.5C15.5 43.2 33 42.8 48 34.8C61 27 68 15 61 8C56.2 3.5 50.2 7 48 15.6C45.8 7 39.8 3.5 35 8C28 15 35 27 48 34.8C63 42.8 80.5 43.2 94.5 39.5"
                    />
                  </svg>
                </span>
                <span className="hero-name hero-name-bride">Mỹ Xinh</span>
              </h1>

              {/* 5. Wedding Date flanked by 4-point stars & expanding fine lines */}
              <div className="hero-date-row">
                <span className="hero-date-ornament left" aria-hidden="true">
                  <span className="hero-date-line left" />
                  <svg
                    className="hero-date-star"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M8 0.8C8.65 5.1 10.9 7.35 15.2 8C10.9 8.65 8.65 10.9 8 15.2C7.35 10.9 5.1 8.65 0.8 8C5.1 7.35 7.35 5.1 8 0.8Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <time
                  className="hero-date-text"
                  dateTime={WEDDING_EVENT.isoDateTime}
                >
                  {HERO_DISPLAY_DATE}
                </time>
                <span className="hero-date-ornament right" aria-hidden="true">
                  <svg
                    className="hero-date-star"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M8 0.8C8.65 5.1 10.9 7.35 15.2 8C10.9 8.65 8.65 10.9 8 15.2C7.35 10.9 5.1 8.65 0.8 8C5.1 7.35 7.35 5.1 8 0.8Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="hero-date-line right" />
                </span>
              </div>

              {/* 6. Two-line italic serif slogan */}
              <p className="hero-quote">
                <span className="hero-quote-line line-1">
                  Từ người dưng thành người thương,
                </span>
                <span className="hero-quote-line line-2">
                  từ người thương thành người một nhà.
                </span>
              </p>

              {/* 7. Delicate botanical leaf sprig SVG */}
              <svg
                className="hero-leaf-sprig"
                viewBox="0 0 124 42"
                fill="none"
                aria-hidden="true"
              >
                <path
                  className="sprig-stem"
                  pathLength={1}
                  d="M66 34.5C49 30.8 31 22.8 17 11.5"
                />
                <path
                  className="sprig-stem"
                  pathLength={1}
                  d="M58 34.5C75 30.8 93 22.8 107 11.5"
                />
                <g className="sprig-leaves">
                  <path d="M25 18C20.2 18.8 16.6 17.2 15.2 13.8C18.8 13.2 22.5 14.8 25 18Z" />
                  <path d="M28.5 20.5C27.2 16 28.8 12.2 32.2 10.8C33 14.4 31.4 18.1 28.5 20.5Z" />
                  <path d="M38 25.5C33.2 26.8 29.4 25.6 27.5 22.4C31.2 21.4 35.1 22.6 38 25.5Z" />
                  <path d="M42.5 27.5C41 23 42.6 19.2 46 17.8C46.8 21.4 45.2 25.1 42.5 27.5Z" />
                  <path d="M53.5 31.4C49.5 34.2 45.8 34.4 43 32C46.2 30 49.9 29.8 53.5 31.4Z" />

                  <path d="M99 18C103.8 18.8 107.4 17.2 108.8 13.8C105.2 13.2 101.5 14.8 99 18Z" />
                  <path d="M95.5 20.5C96.8 16 95.2 12.2 91.8 10.8C91 14.4 92.6 18.1 95.5 20.5Z" />
                  <path d="M86 25.5C90.8 26.8 94.6 25.6 96.5 22.4C92.8 21.4 88.9 22.6 86 25.5Z" />
                  <path d="M81.5 27.5C83 23 81.4 19.2 78 17.8C77.2 21.4 78.8 25.1 81.5 27.5Z" />
                  <path d="M70.5 31.4C74.5 34.2 78.2 34.4 81 32C77.8 30 74.1 29.8 70.5 31.4Z" />

                  <circle className="sprig-bud" cx="54" cy="24.5" r="1.5" />
                  <circle className="sprig-bud" cx="70" cy="24.5" r="1.5" />
                  <circle className="sprig-bud" cx="62" cy="27.2" r="1.35" />
                </g>
              </svg>
            </div>

            {/* Layer 4 & Layer 5: Polaroid wedding album + satin bow & script caption */}
            <div className="hero-carousel">
              <StackedPhotoCarousel
                photos={retroPhotos}
                isActive={phase === "completed"}
                entering={phase === "photos-entering"}
              />
            </div>
          </div>

          {/* Layer 7: Scroll down indicator */}
          <a
            className="hero-scroll"
            href="#couple"
            onClick={handleScrollToCouple}
          >
            <span className="hero-scroll-label">
              KÉO XUỐNG KHÁM PHÁ THIỆP
            </span>
            <svg
              className="hero-scroll-chevrons"
              viewBox="0 0 20 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 3L10 8.6L16 3"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 8.5L10 14.1L16 8.5"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </Hero>
        <WeddingCeremony
          active={opened}
          groomImageUrl={imageUrls["groom-portrait"]}
          brideImageUrl={imageUrls["bride-portrait"]}
          backgroundUrl={imageUrls["bg-couple"]}
          mobileBackgroundUrl={imageUrls["bg-couple-mobile"]}
          tapeUrl={imageUrls["couple-tape"]}
          quillUrl={imageUrls["couple-quill"]}
        />
        <OurStorySection
          story={story}
          imageUrls={imageUrls}
          leftOrder={storyLeftOrder}
          rightOrder={storyRightOrder}
        />
        <SaveTheDateSection imageUrls={imageUrls} />
        <WeddingDaySection imageUrls={imageUrls} />
        <WeddingGalleryAlbum imageUrls={imageUrls} albumOrder={albumOrder} album={album} />
        <RsvpSection imageUrls={imageUrls} />
        <WishesSection imageUrls={imageUrls} />
        <WeddingGiftSection imageUrls={imageUrls} giftConfig={giftConfig} />
        <ThankYouSection imageUrls={imageUrls} />
        <MusicPlayer startRef={musicStartRef} />
      </div>
    </Page>
  );
}
const Intro = styled.div<{ $backgroundUrl?: string }>`
  position: fixed;
  inset: 0;
  z-index: 20;
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  padding: clamp(24px, 5.5vh, 52px) clamp(22px, 5vw, 72px) 28px;
  color: #722c32;
  background-color: #f8f4ee;
  background-image: ${({ $backgroundUrl }) =>
    $backgroundUrl
      ? `url("${$backgroundUrl}")`
      : "radial-gradient(ellipse at 50% 46%, #fffaf5 0%, #f8f4ee 62%, #f3ebe3 100%)"};
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  overflow: hidden;
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 650ms ease,
    transform 650ms ease;
  animation: intro-arrive 800ms ease both;
  @keyframes intro-arrive {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  &.opening {
    pointer-events: none;
    animation: intro-opening-exit 2250ms cubic-bezier(0.22, 0.72, 0.26, 1) both;
  }
  &.opening .couple-heading {
    opacity: 0;
    transition: opacity 280ms ease;
  }
  @keyframes intro-opening-exit {
    0%,
    92% {
      opacity: 1;
      transform: translateY(0);
    }
    100% {
      opacity: 0;
      transform: translateY(-16px);
    }
  }
  .tiny-star {
    width: 30px;
    height: 38px;
    fill: none;
    stroke: #722c32;
    stroke-width: 1.5;
  }
  .couple-heading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(20px, 1.7vw, 24px);
    width: 100%;
    margin: 0 0 24px;
    color: #801524;
    font-family: "Pinyon Script", cursive;
    font-size: clamp(32px, 5.5vw, 92px);
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: 0;
    white-space: nowrap;
    text-align: center;
    animation: message-arrive 950ms 180ms cubic-bezier(0.22, 0.72, 0.26, 1) both;
  }
  .couple-heading svg {
    width: clamp(20px, 0.45em, 36px);
    height: clamp(20px, 0.45em, 36px);
    flex: none;
    stroke-width: 1.6;
  }
  @keyframes message-arrive {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @media (max-width: 767px) {
    padding: 24px 6vw 22px;
    background-image: ${({ $backgroundUrl }) =>
      $backgroundUrl
        ? `url("${$backgroundUrl}")`
        : "radial-gradient(ellipse at 50% 46%, #fffaf5 0%, #f8f4ee 62%, #f3ebe3 100%)"};
    background-size: cover;
    background-position: center;
    .couple-heading {
      font-size: clamp(32px, 9.5vw, 54px);
      gap: clamp(8px, 2vw, 16px);
    }
    .couple-heading svg {
      width: clamp(18px, 0.45em, 24px);
      height: clamp(18px, 0.45em, 24px);
    }
  }
  @media (max-width: 359px) {
    .couple-heading {
      font-size: clamp(32px, 10vw, 36px);
      gap: clamp(4px, 1.25vw, 6px);
    }
  }
  @media (max-width: 390px) {
    padding-inline: 5vw;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    &.opening {
      animation: none;
      opacity: 0;
      transform: none;
    }
    .couple-heading {
      animation: none;
      opacity: 1;
      transform: none;
    }
  }
`;
const IntroTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1230px;
  width: 100%;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  .header-label {
    display: flex;
    align-items: center;
    color: #722c32;
    font:
      500 15px/1 "Cormorant Garamond",
      serif;
    letter-spacing: 0.16em;
    white-space: nowrap;
  }
  @media (max-width: 767px) {
    justify-content: center;
    .header-label {
      font-size: 12px;
      letter-spacing: 0.13em;
    }
    .tiny-star {
      position: absolute;
      right: 0;
      width: 22px;
      height: 28px;
    }
  }
  @media (max-width: 390px) {
    .header-label {
      font-size: 11px;
      letter-spacing: 0.11em;
    }
  }
`;
const IntroCenter = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  position: relative;
  z-index: 1;
  padding-top: clamp(16px, 3.2vh, 30px);
  .opening-instruction {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: clamp(30px, 4.5vh, 40px);
  }
  .opening-instruction p {
    margin: 0;
    color: #8b3039;
    font:
      400 clamp(11px, 1.2vw, 18px)/1.4 "Montserrat",
      sans-serif;
    letter-spacing: 3px;
    text-align: center;
    white-space: nowrap;
  }
  .wedding-details {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(6px, 0.9vw, 12px);
    margin-top: clamp(24px, 4vh, 40px);
    color: #801b29;
    font-family: "Cormorant Garamond", serif;
  }
  .detail-date,
  .detail-venue {
    display: flex;
    align-items: center;
    gap: clamp(5px, 0.6vw, 9px);
    font-size: clamp(13px, 1.3vw, 20px);
    font-weight: 500;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .detail-date svg,
  .detail-venue svg {
    width: clamp(18px, 1.45vw, 22px);
    height: clamp(18px, 1.45vw, 22px);
    flex: none;
    stroke-width: 1.5;
  }
  .detail-venue svg {
    stroke: #801b29;
    fill: none;
  }
  .detail-divider {
    height: 28px;
    width: 1px;
    background: #a05257;
    flex: none;
  }
  @media (max-width: 767px) {
    padding-top: 18px;
    .opening-instruction {
      width: 100%;
      margin-top: 20px;
    }
    .opening-instruction p {
      font-size: clamp(11px, 3vw, 15px);
      letter-spacing: 1.5px;
    }
    .wedding-details {
      gap: clamp(8px, 2vw, 14px);
      margin-top: 22px;
      width: min(100%, 430px);
    }
    .detail-date,
    .detail-venue {
      gap: 6px;
      font-size: clamp(13px, 3.2vw, 16px);
      letter-spacing: 1px;
    }
    .detail-divider {
      height: 22px;
    }
  }
  @media (max-width: 420px) {
    .wedding-details {
      gap: 7px;
      margin-top: 18px;
    }
    .detail-date,
    .detail-venue {
      gap: 5px;
      font-size: 13px;
    }
    .detail-date svg,
    .detail-venue svg {
      width: 18px;
      height: 18px;
    }
  }
`;
const EnvelopeWrap = styled.div`
  position: relative;
  z-index: 2;
  width: min(570px, 48vw);
  aspect-ratio: 1074 / 676;
  margin-top: clamp(14px, 2.5vh, 24px);
  perspective: 1000px;
  filter: drop-shadow(0 22px 19px #49232a35);
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  &:focus-visible {
    outline: 2px solid #722c32;
    outline-offset: 8px;
  }
  &:hover .wax-seal {
    transform: translate(-50%, -50%) scale(1.04);
    filter: brightness(1.05);
  }
  &:active:not(.opening) .wax-seal {
    transform: translate(-50%, -50%) scale(0.96);
  }
  &.opening {
    cursor: wait;
  }
  .heart-particles {
    position: absolute;
    inset: 0;
    z-index: 10;
    overflow: visible;
    pointer-events: none;
  }
  .heart-particle {
    position: absolute;
    width: var(--heart-size);
    height: var(--heart-size);
    fill: none;
    stroke-width: 1.5;
    opacity: 0;
    will-change: transform, opacity;
  }
  .heart-particle.filled {
    fill: currentColor;
  }
  &.opening .heart-particle {
    animation: heart-float 1600ms cubic-bezier(0.22, 1, 0.36, 1) var(--delay)
      both;
  }
  @keyframes heart-float {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.7);
    }
    16% {
      opacity: 0.88;
    }
    100% {
      opacity: 0;
      transform: translate(
          calc(-50% + var(--drift-x)),
          calc(-50% + var(--rise-y))
        )
        scale(0.92) rotate(var(--rotation));
    }
  }
  animation: envelope-arrive 850ms 100ms cubic-bezier(0.2, 0.7, 0.25, 1) both;
  @keyframes envelope-arrive {
    from {
      opacity: 0;
      transform: translateY(18px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @media (max-width: 1023px) {
    width: min(540px, 62vw);
  }
  @media (max-width: 767px) {
    width: min(570px, 86vw);
    margin-top: 15px;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    .heart-particles {
      display: none;
    }
    &:hover .wax-seal,
    &:active:not(.opening) .wax-seal {
      transform: translate(-50%, -50%);
      filter: none;
    }
  }
`;
const EnvelopeArtwork = styled.div`
  position: absolute;
  inset: 0;
  .opening & {
    animation: envelope-press 180ms ease-out both;
  }
  @keyframes envelope-press {
    0% {
      transform: scale(1);
    }
    48% {
      transform: scale(0.985);
    }
    100% {
      transform: scale(1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .opening & {
      animation: none;
      transform: none;
    }
  }
`;
const EnvelopeBack = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  background: linear-gradient(145deg, #913a42 0%, #762b34 56%, #63232d 100%);
  border: 1px solid #67242e;
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.16;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
  }
`;
const InvitationRevealClip = styled.div`
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  clip-path: inset(-65% 0 0);
`;
const InvitationComposition = styled.div`
  position: absolute;
  inset: 0;
  visibility: hidden;
  transform: translateY(78%);
  ${EnvelopeWrap}.opening & {
    animation: invitation-rise 900ms 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  @keyframes invitation-rise {
    0% {
      visibility: visible;
      transform: translateY(78%);
    }
    100% {
      visibility: visible;
      transform: translateY(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    ${EnvelopeWrap}.opening & {
      animation: none;
      visibility: visible;
      transform: translateY(0);
    }
  }
`;
const WeddingPhotoFrame = styled.div`
  position: absolute;
  z-index: 2;
  top: -22%;
  left: 15%;
  width: 70%;
  height: 148.3%;
  box-sizing: border-box;
  padding: 10px;
  background: #fff;
  border: 1px solid #f8f4ef;
  box-shadow:
    0 14px 28px #34151f48,
    0 3px 8px #34151f30;
  transform: none;
  img,
  svg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  @media (max-width: 767px) {
    padding: 8px;
  }
`;
const WeddingPhotoPlaceholder = styled.svg`
  background: #e8e4e6;
`;
const EnvelopeSideFlap = styled.div<{
  $side: "left" | "right";
  $src?: string;
}>`
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  clip-path: ${({ $side }) =>
    $side === "left"
      ? "polygon(0 39%, 8% 60%, 0 100%)"
      : "polygon(100% 39%, 92% 60%, 100% 100%)"};
  background: ${({ $src, $side }) =>
    $src
      ? `url("${$src}") center / 100% 100% no-repeat`
      : $side === "left"
        ? "linear-gradient(130deg, #914047, #6d252e)"
        : "linear-gradient(230deg, #914047, #6d252e)"};
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.14;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
    display: ${({ $src }) => ($src ? "none" : "block")};
  }
`;
const EnvelopeFront = styled.div<{ $src?: string }>`
  position: absolute;
  inset: 0;
  z-index: 5;
  background: ${({ $src }) =>
    $src
      ? `url("${$src}") center / 100% 100% no-repeat`
      : "linear-gradient(25deg, #66232d 0%, #81313a 49%, #752831 100%)"};
  background-color: ${({ $src }) => ($src ? "transparent" : "#722c32")};
  clip-path: polygon(0 40%, 50% 61%, 100% 40%, 100% 100%, 0 100%);
  pointer-events: none;
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.16;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
    display: ${({ $src }) => ($src ? "none" : "block")};
  }
`;
const EnvelopeClosed = styled.img`
  position: absolute;
  inset: 0;
  z-index: 7;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
  opacity: 1;
  transition: opacity 180ms ease;
  pointer-events: none;
  ${EnvelopeWrap}.opening & {
    opacity: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const EnvelopeFlapGroup = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  transform-origin: 50% 0;
  transform-style: preserve-3d;
  clip-path: polygon(0 0, 100% 0, 50% 60%);
  ${EnvelopeWrap}.opening & {
    animation: open-envelope-flap 450ms cubic-bezier(0.22, 0.72, 0.26, 1) both;
  }
  @keyframes open-envelope-flap {
    to {
      transform: rotateX(-180deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    ${EnvelopeWrap}.opening & {
      animation: none;
      transform: rotateX(-180deg);
    }
  }
`;
const EnvelopeFlap = styled.div<{ $src?: string }>`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: ${({ $src }) =>
    $src
      ? `url("${$src}") center / 100% 100% no-repeat`
      : "linear-gradient(145deg, #99414a 0%, #812f39 48%, #6f2731 100%)"};
  background-color: ${({ $src }) => ($src ? "transparent" : "#722c32")};
  backface-visibility: visible;
  pointer-events: none;
  &:after {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.16;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
    display: ${({ $src }) => ($src ? "none" : "block")};
  }
`;
const Wax = styled.div<{ $hasImage: boolean }>`
  position: absolute;
  z-index: 8;
  left: 50%;
  top: 55%;
  transform: translate(-50%, -50%);
  opacity: 1;
  width: clamp(68px, 7vw, 94px);
  aspect-ratio: 1;
  border: ${({ $hasImage }) => ($hasImage ? "0" : "1px solid #bd7574")};
  border-radius: 50%;
  background: ${({ $hasImage }) =>
    $hasImage
      ? "transparent"
      : "radial-gradient(circle at 34% 25%, #a84c52 0%, #8d303b 31%, #69212e 72%, #541923 100%)"};
  color: #f5e1c0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  pointer-events: none;
  user-select: none;
  box-shadow: ${({ $hasImage }) =>
    $hasImage
      ? "none"
      : `inset 0 0 0 4px #722c327e,
        inset 0 0 0 6px #b2626870,
        inset 2px 3px 5px #f0a3a146,
        0 4px 7px #3a151d68`};
  transition:
    opacity 350ms ease,
    transform 220ms ease,
    filter 220ms ease,
    box-shadow 220ms ease;
  &.wax-seal {
    transition:
      opacity 350ms ease,
      transform 220ms ease,
      filter 220ms ease,
      box-shadow 220ms ease;
  }
  &:before {
    content: "";
    position: absolute;
    inset: -4px;
    border: 2px solid #86303a;
    border-radius: 46% 52% 48% 53%;
    box-shadow:
      0 2px 3px #35141c66,
      inset 0 1px 2px #e58b8a80;
    display: ${({ $hasImage }) => ($hasImage ? "none" : "block")};
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: ${({ $hasImage }) =>
      $hasImage ? "drop-shadow(0 4px 5px #3a151d68)" : "none"};
    transition: inherit;
  }
  backface-visibility: hidden;
  span {
    position: absolute;
    font:
      italic 500 clamp(24px, 2.3vw, 31px)/1 "Cormorant Garamond",
      serif;
    text-shadow:
      0 1px 1px #3b111c,
      0 -1px 1px #fff3d56b;
  }
  span:first-child {
    transform: translateX(-6px) translateY(-1px);
  }
  span:last-child {
    transform: translateX(6px) translateY(2px);
  }
  ${EnvelopeWrap}.opening & {
    animation: wax-release 420ms 80ms cubic-bezier(0.22, 0.72, 0.26, 1) both;
  }
  @keyframes wax-release {
    0% {
      opacity: 1;
      top: 55%;
      transform: translate(-50%, -50%) scale(1);
    }
    18% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.82);
    }
    100% {
      opacity: 1;
      top: 69%;
      transform: translate(-50%, -50%) scale(1);
    }
  }
  @media (max-width: 767px) {
    width: 68px;
    span {
      font-size: 24px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    ${EnvelopeWrap}.opening & {
      animation: none;
      opacity: 1;
      top: 69%;
      transform: translate(-50%, -50%);
    }
  }
`;
const HeroBackgroundLayer = styled.div<{
  $desktopBg: string;
  $mobileBg: string;
  $hasCustomMobileBg: boolean;
}>`
  position: absolute;
  inset: 0;
  z-index: 1;
  background-color: #f6ede6;
  background-image: ${({ $desktopBg }) => `url("${$desktopBg}")`};
  background-repeat: no-repeat;
  background-position: left center;
  background-size: cover;
  pointer-events: none;

  @media (max-width: 767px) {
    background-image: ${({ $mobileBg }) => `url("${$mobileBg}")`};
    background-position: ${({ $hasCustomMobileBg }) =>
      $hasCustomMobileBg ? "center" : "left center"};
  }
`;

const Hero = styled.section`
  --hero-burgundy: #801c32;
  --hero-wine: #6e1a2c;
  --hero-sketch-burgundy: #8a3848;
  --hero-sprig-brown: #8d585a;

  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(36px, 5.4vh, 64px) clamp(32px, 5.6vw, 96px)
    clamp(78px, 10vh, 108px);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f6ede6;

  .hero-layout {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr);
    align-items: center;
    column-gap: clamp(22px, 3.2vw, 52px);
    width: min(100%, 1340px);
    margin: 0 auto;
  }

  /* Layer 3: Typography & SVG ornaments (55% left area on Desktop) */
  .hero-copy {
    position: relative;
    z-index: 3;
    grid-column: 1;
    justify-self: center;
    width: 100%;
    max-width: 720px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .hero-writing-pen {
    position: absolute;
    top: 0;
    left: 0;
    height: clamp(76px, 9vh, 92px);
    width: auto;
    z-index: 2;
    pointer-events: none;
    transform-origin: 35.5% 82%;
    translate: -35.5% -82%;
    opacity: 0;
    @media (max-width: 1080px) { height: clamp(64px, 8vh, 78px); }
    @media (max-width: 767px) { height: clamp(52px, 7vh, 62px); }
  }

  .hero-carousel {
    position: relative;
    z-index: 4;
    grid-column: 2;
    justify-self: center;
    width: 100%;
  }

  /* 1. Hand-drawn bow above THE WEDDING OF */
  .hero-top-bow {
    width: clamp(144px, 14.6vw, 200px);
    height: auto;
    margin-bottom: clamp(8px, 1.2vh, 14px);
    color: var(--hero-sketch-burgundy);
    overflow: visible;
  }

  .hero-top-bow .bow-stroke {
    stroke: currentColor;
    stroke-width: 1.3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .hero-top-bow .bow-crease-left,
  .hero-top-bow .bow-crease-right {
    stroke-width: 1;
  }

  /* 2 & 3. THE WEDDING OF + subtle tapered horizontal line */
  .hero-welcome-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: clamp(14px, 2vh, 22px);
  }

  .hero-welcome {
    margin: 0;
    padding-left: 0.34em;
    color: var(--hero-burgundy);
    font:
      600 clamp(12px, 1.15vw, 16px)/1.35 "Cormorant Garamond",
      "Playfair Display",
      serif;
    letter-spacing: clamp(3.6px, 0.36vw, 5.4px);
    text-transform: uppercase;
    white-space: nowrap;
  }

  .hero-welcome-line {
    display: block;
    width: clamp(190px, 21.5vw, 305px);
    height: 1px;
    margin-top: clamp(9px, 1.2vh, 13px);
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(128, 28, 50, 0.14) 18%,
      rgba(128, 28, 50, 0.42) 50%,
      rgba(128, 28, 50, 0.14) 82%,
      transparent 100%
    );
  }

  /* 4. Hùng Anh ♡ Mỹ Xinh */
  .hero-names {
    margin: 0 0 clamp(14px, 2.1vh, 22px);
    padding: 0.08em 0.18em;
    color: var(--hero-burgundy);
    display: inline-flex;
    align-items: baseline;
    justify-content: center;
    gap: 0;
    font:
      400 clamp(44px, 5.05vw, 76px)/1.18 "Great Vibes",
      "Alex Brush",
      cursive;
    white-space: nowrap;
  }

  .hero-name {
    display: inline-block;
    padding: 0.24em 0.18em 0.3em 0.22em;
    margin: -0.24em -0.14em -0.3em -0.14em;
  }

  .hero-heart-connector {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: clamp(50px, 5.1vw, 76px);
    margin: 0 clamp(-6px, -0.35vw, -3px);
    transform: translateY(0.06em);
    flex: none;
  }

  .hero-heart-svg {
    width: 100%;
    height: auto;
    overflow: visible;
    transform-origin: 50% 48%;
  }

  .hero-heart-stroke {
    stroke: var(--hero-burgundy);
    stroke-width: 1.95;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &[data-phase="completed"] .hero-heart-svg {
    animation: hero-heart-pulse 4600ms 2500ms ease-in-out infinite;
  }

  &[data-ambient-paused="true"] .hero-heart-svg {
    animation-play-state: paused;
  }

  /* 5. Wedding Date: ───✦  14 . 03 . 2027  ✦─── */
  .hero-date-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: clamp(10px, 1.15vw, 18px);
    margin-bottom: clamp(16px, 2.3vh, 24px);
    color: var(--hero-burgundy);
  }

  .hero-date-text {
    font:
      600 clamp(17px, 1.65vw, 24px)/1.2 "Cormorant Garamond",
      "Playfair Display",
      serif;
    font-variant-numeric: lining-nums;
    letter-spacing: 0.14em;
    white-space: nowrap;
  }

  .hero-date-ornament {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .hero-date-star {
    width: 10px;
    height: 10px;
    flex: none;
  }

  &[data-phase="writing"] .hero-date-star path {
    stroke: currentColor;
    stroke-width: 0.55;
  }

  .hero-date-line {
    display: block;
    width: clamp(28px, 3.3vw, 48px);
    height: 1px;
  }

  .hero-date-line.left {
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(128, 28, 50, 0.55) 100%
    );
    transform-origin: right center;
  }

  .hero-date-line.right {
    background: linear-gradient(
      90deg,
      rgba(128, 28, 50, 0.55) 0%,
      transparent 100%
    );
    transform-origin: left center;
  }

  /* 6. Two-line italic serif slogan */
  .hero-quote {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 520px;
    margin: 0 auto clamp(14px, 2vh, 20px);
    color: var(--hero-wine);
    font:
      italic 500 clamp(17px, 1.52vw, 22px)/1.6 "Cormorant Garamond",
      "Playfair Display",
      serif;
    letter-spacing: 0.01em;
    text-align: center;
  }

  .hero-quote-line {
    display: block;
  }

  /* 7. Small botanical leaf sprig below slogan */
  .hero-leaf-sprig {
    width: clamp(66px, 6.4vw, 90px);
    height: auto;
    color: var(--hero-sprig-brown);
    overflow: visible;
  }

  .hero-leaf-sprig .sprig-stem {
    stroke: currentColor;
    stroke-width: 1.25;
    stroke-linecap: round;
  }

  .hero-leaf-sprig .sprig-leaves path {
    fill: rgba(141, 88, 90, 0.2);
    stroke: currentColor;
    stroke-width: 1.05;
    stroke-linejoin: round;
  }

  .hero-leaf-sprig .sprig-bud {
    fill: #fff7f4;
    stroke: currentColor;
    stroke-width: 0.9;
  }

  /* Layer 7: Scroll down indicator */
  .hero-scroll {
    position: absolute;
    z-index: 7;
    left: 50%;
    bottom: clamp(18px, 2.8vh, 30px);
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    color: var(--hero-burgundy);
    text-decoration: none;
    transform: translateX(-50%);
    opacity: 0;
    visibility: hidden;
    transition: color 200ms ease;

    &:hover {
      color: #5f1122;
    }

    &:focus-visible {
      outline: 2px solid rgba(128, 28, 50, 0.5);
      outline-offset: 6px;
      border-radius: 4px;
    }
  }

  .hero-scroll-label {
    padding-left: 0.24em;
    font:
      600 clamp(10px, 0.88vw, 12.5px)/1.3 "Cormorant Garamond",
      "Playfair Display",
      serif;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .hero-scroll-chevrons {
    width: 17px;
    height: 14px;
    color: var(--hero-burgundy);
    animation: hero-chevron-bob 2100ms ease-in-out infinite;
  }

  &[data-ambient-paused="true"] .hero-scroll-chevrons {
    animation-play-state: paused;
  }

  &[data-phase="completed"] .hero-scroll {
    visibility: visible;
    animation: hero-scroll-appear 620ms cubic-bezier(0.22, 1, 0.36, 1)
      forwards;
  }

  @keyframes hero-heart-pulse {
    0%,
    74%,
    100% {
      transform: scale(1);
    }
    82% {
      transform: scale(1.048);
    }
    90% {
      transform: scale(0.995);
    }
    95% {
      transform: scale(1.024);
    }
  }

  @keyframes hero-scroll-appear {
    from {
      opacity: 0;
      transform: translate(-50%, 8px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  @keyframes hero-chevron-bob {
    0%,
    100% {
      transform: translate3d(0, 0, 0);
    }
    50% {
      transform: translate3d(0, 5px, 0);
    }
  }

  /* Tablet Landscape (901px - 1080px): compact 2-column without overlap */
  @media (max-width: 1080px) {
    padding: clamp(32px, 4.5vh, 52px) clamp(24px, 3.8vw, 48px) 80px;

    .hero-layout {
      grid-template-columns: minmax(0, 1.16fr) minmax(0, 0.84fr);
      column-gap: clamp(16px, 2.4vw, 32px);
    }

    .hero-names {
      font-size: clamp(38px, 4.55vw, 56px);
    }

    .hero-heart-connector {
      width: clamp(42px, 4.6vw, 58px);
    }
  }

  /* Tablet Portrait & Mobile (<= 900px): clean 1-column layout */
  @media (max-width: 900px) {
    min-height: 100svh;
    height: auto;
    flex-direction: column;
    justify-content: space-between;
    padding: clamp(34px, 5.5vh, 52px) clamp(18px, 5vw, 42px)
      clamp(26px, 4.5vh, 38px);

    .hero-layout {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(26px, 4.2vh, 38px);
      width: 100%;
    }

    .hero-copy {
      max-width: 580px;
    }

    .hero-carousel {
      margin-bottom: clamp(30px, 5.5vw, 44px);
    }

    .hero-scroll {
      position: relative;
      left: auto;
      bottom: auto;
      margin: 4px auto 0;
      transform: none;
    }

    @keyframes hero-scroll-appear {
      from {
        opacity: 0;
          }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }
  }

  /* Mobile (<= 767px) */
  @media (max-width: 767px) {
    padding: clamp(30px, 5vh, 44px) 16px clamp(24px, 4vh, 34px);

    .hero-top-bow {
      width: clamp(118px, 34vw, 148px);
      margin-bottom: 8px;
    }

    .hero-welcome-block {
      margin-bottom: 12px;
    }

    .hero-welcome {
      font-size: clamp(10.5px, 2.9vw, 13px);
      letter-spacing: clamp(2.6px, 0.8vw, 3.8px);
    }

    .hero-welcome-line {
      width: min(62vw, 220px);
      margin-top: 8px;
    }

    .hero-names {
      font-size: clamp(31px, 8.5vw, 46px);
      margin-bottom: 12px;
      padding: 0.06em 0.08em;
    }

    .hero-heart-connector {
      width: clamp(36px, 9.8vw, 50px);
      margin: 0 -3px;
    }

    .hero-date-row {
      gap: 9px;
      margin-bottom: 13px;
    }

    .hero-date-text {
      font-size: clamp(15px, 4.1vw, 18.5px);
      letter-spacing: 0.12em;
    }

    .hero-date-line {
      width: clamp(20px, 6.5vw, 32px);
    }

    .hero-date-star {
      width: 8.5px;
      height: 8.5px;
    }

    .hero-quote {
      font-size: clamp(15.5px, 4.2vw, 18.5px);
      line-height: 1.58;
      margin-bottom: 12px;
      padding-inline: 4px;
    }

    .hero-leaf-sprig {
      width: clamp(56px, 16vw, 72px);
    }

    .hero-carousel {
      margin-bottom: clamp(34px, 9vw, 46px);
    }

    .hero-scroll-label {
      font-size: 10.5px;
      letter-spacing: 0.2em;
    }
  }

  /* Ultra-small phones (<= 345px): intentional wrap so zero horizontal overflow */
  @media (max-width: 345px) {
    .hero-names {
      flex-wrap: wrap;
      white-space: normal;
      row-gap: 2px;
      font-size: 32px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-top-bow .bow-stroke,
    .hero-heart-stroke,
    .hero-leaf-sprig .sprig-stem {
      animation: none !important;
      opacity: 1 !important;
      stroke-dashoffset: 0 !important;
    }

    .hero-welcome-line,
    .hero-name,
    .hero-date-text,
    .hero-date-star,
    .hero-date-line,
    .hero-quote-line,
    .hero-leaf-sprig .sprig-leaves,
    .hero-scroll,
    .hero-heart-svg,
    .hero-scroll-chevrons {
      animation: none !important;
      opacity: 1 !important;
      clip-path: none !important;
      transform: none !important;
    }

    .hero-scroll {
      transform: translateX(-50%) !important;
    }

    @media (max-width: 900px) {
      .hero-scroll {
        transform: none !important;
      }
    }
  }
`;
const MusicWidget = styled.div`
  position: fixed;
  z-index: 15;
  right: max(18px, env(safe-area-inset-right));
  bottom: max(18px, env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  .music-toggle,
  .playlist-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 52px;
    min-height: 52px;
    border: 0;
    border-radius: 50%;
    background: #a97680;
    color: white;
    box-shadow: 0 5px 18px #765b5730;
  }
  .playlist-toggle {
    width: 42px;
    min-width: 42px;
    min-height: 42px;
    background: #fffaf5;
    color: #806a63;
  }
  .playlist {
    width: min(310px, calc(100vw - 36px));
    padding: 16px;
    border: 1px solid #e9d8d1;
    background: #fffaf5;
    box-shadow: 0 12px 32px #765b5726;
  }
  .playlist strong {
    display: block;
    margin: 0 0 8px;
    color: #715a55;
    font:
      500 23px "Cormorant Garamond",
      serif;
  }
  .playlist button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 4px;
    border: 0;
    border-bottom: 1px solid #f0e2dc;
    background: transparent;
    color: #806a63;
    text-align: left;
    font: inherit;
    font-size: 14px;
  }
  .playlist button.active {
    color: #a97680;
  }
  .playlist small {
    display: block;
    margin-top: 10px;
    color: #ad8582;
    font-size: 13px;
    line-height: 1.5;
  }
`;
