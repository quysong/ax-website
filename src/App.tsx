import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent
} from "react";
import { styled } from "styled-components";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  Send,
  Volume2,
  VolumeX
} from "lucide-react";
import { imageSlots, type ImageSlotId } from "./image-slots";
import type { MusicTrack } from "./music";
import StackedPhotoCarousel from "./StackedPhotoCarousel";
import WeddingCeremony from "./WeddingCeremony";
const WEDDING_DATE = new Date("2027-03-14T17:30:00+07:00");
const COUNT_LABELS: Record<string, string> = {
  days: "NGÀY",
  hours: "GIỜ",
  minutes: "PHÚT",
  seconds: "GIÂY"
};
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
let managedImagesRequest:
  | Promise<Partial<Record<ImageSlotId, string>>>
  | undefined;

function loadManagedImageUrls(): Promise<Partial<Record<ImageSlotId, string>>> {
  if (!managedImagesRequest) {
    managedImagesRequest = fetch("/api/images")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Image list request failed (${response.status}).`);
        }
        const result = (await response.json()) as {
          images?: Partial<Record<ImageSlotId, string>>;
        };
        return result.images ?? {};
      })
      .catch((error: unknown) => {
        managedImagesRequest = undefined;
        throw error;
      });
  }
  return managedImagesRequest;
}
const Page = styled.main<{ $locked: boolean }>`
  overflow: hidden;
  background: #f8eee8;
  height: ${({ $locked }) => ($locked ? "100vh" : "auto")};
  @supports (height: 100svh) {
    height: ${({ $locked }) => ($locked ? "100svh" : "auto")};
  }
`;
const Eyebrow = styled.p`
  font-size: 13px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ad8582;
  font-weight: 600;
`;
const Script = styled.span`
  font-family: "Caveat", cursive;
  font-weight: 600;
  color: #bd8991;
`;
const Heading = styled.h2`
  font-family: "Cormorant Garamond", serif;
  font-size: clamp(42px, 7vw, 76px);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.035em;
  color: #715a55;
  margin: 12px 0 18px;
`;
const Section = styled.section<{
  $soft?: boolean;
}>`
  background: ${({ $soft }) => ($soft ? "#f4e7e4" : "#f8eee8")};
  padding: 110px max(24px, calc((100vw - 1080px) / 2));
  position: relative;
  @media (max-width: 640px) {
    padding: 76px 22px;
  }
`;
const Button = styled.button`
  border: 0;
  border-radius: 99px;
  padding: 14px 23px;
  background: #bd8991;
  color: white;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition:
    transform 0.2s,
    background 0.2s;
  &:hover {
    transform: translateY(-2px);
    background: #a97680;
  }
  &:disabled {
    opacity: 0.55;
    cursor: wait;
  }
`;
const OutlineButton = styled(Button)`
  background: transparent;
  color: #795f59;
  border: 1px solid #d9bfc0;
  &:hover {
    background: #f7e8e6;
    color: #795f59;
  }
`;
function WeddingPhoto({
  slotId,
  src,
  alt,
  eager = false
}: {
  slotId: ImageSlotId;
  src?: string;
  alt: string;
  eager?: boolean;
}) {
  const slot = imageSlots.find((imageSlot) => imageSlot.id === slotId);
  if (!src || !slot) return null;

  return (
    <img
      src={src}
      width={slot.width}
      height={slot.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      alt={alt}
      onLoad={(event) =>
        event.currentTarget.parentElement?.classList.add("has-image")
      }
      onError={(event) => {
        event.currentTarget.style.display = "none";
        event.currentTarget.parentElement?.classList.remove("has-image");
      }}
    />
  );
}
function Countdown({
  className,
  labels = "uppercase"
}: {
  className?: string;
  labels?: "uppercase" | "lowercase";
}) {
  const getTime = () => {
    const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000)
    };
  };
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  useEffect(() => {
    setTime(getTime());
    const timer = window.setInterval(() => setTime(getTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <CountGrid className={className}>
      {Object.entries(time).map(([label, value]) => (
        <CountUnit key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>
            {labels === "lowercase"
              ? (COUNT_LABELS[label] ?? label).toLocaleLowerCase("vi")
              : (COUNT_LABELS[label] ?? label)}
          </span>
        </CountUnit>
      ))}
    </CountGrid>
  );
}
function Envelope({
  onOpen,
  imageUrls
}: {
  onOpen: () => void;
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
function RSVP() {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guests, setGuests] = useState("2");
  const [message, setMessage] = useState("");
  const [publishWish, setPublishWish] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    const payload = {
      name,
      attendance,
      guests: attendance === "yes" ? Number(guests) : 0,
      message,
      publishWish,
      submittedAt: new Date().toISOString()
    };
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = (await response.json()) as {
        error?: string;
        ok?: boolean;
      };
      if (!response.ok || result.ok !== true) {
        throw new Error(result.error ?? "RSVP submission failed");
      }
      setStatus("success");
    } catch (error) {
      console.error("Could not submit RSVP.", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Chưa gửi được xác nhận vào Google Sheets."
      );
      setStatus("error");
    }
  }
  return (
    <RSVPCard>
      <div className="rsvp-stamp">
        PLEASE
        <br />
        REPLY
        <br />
        <Heart size={18} />
      </div>
      <Eyebrow>WE SAVED YOU A SEAT</Eyebrow>
      <h3>Hẹn gặp bạn nhé!</h3>
      <p className="sub">
        Sự hiện diện của bạn là món quà quý giá với chúng mình. Hãy cho Anh &
        Xinh biết bạn có thể đến chung vui nhé.
      </p>
      {status === "success" ? (
        <Success>
          <Check size={30} />
          <b>Cảm ơn bạn thật nhiều!</b>
          <span>Xác nhận của bạn đã được gửi đi.</span>
        </Success>
      ) : (
        <form onSubmit={submit}>
          <label>
            Họ và tên
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên của bạn"
            />
          </label>
          <label>
            Bạn sẽ đến chung vui chứ?
            <div className="choice">
              <button
                type="button"
                className={attendance === "yes" ? "active" : ""}
                onClick={() => setAttendance("yes")}
              >
                ♡ Có, chắc chắn rồi
              </button>
              <button
                type="button"
                className={attendance === "no" ? "active" : ""}
                onClick={() => setAttendance("no")}
              >
                Rất tiếc, mình bận
              </button>
            </div>
          </label>
          {attendance === "yes" && (
            <label>
              Số lượng khách
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option value="1">1 người</option>
                <option value="2">2 người</option>
                <option value="3">3 người</option>
                <option value="4">4 người</option>
              </select>
            </label>
          )}
          <label>
            Gửi lời nhắn (không bắt buộc)
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Một lời chúc dành cho tụi mình..."
              rows={3}
            />
          </label>
          <label className="wish-consent">
            <input
              type="checkbox"
              checked={publishWish}
              onChange={(event) => setPublishWish(event.target.checked)}
            />
            <span>
              Mình đồng ý công khai tên và lời chúc này trên thiệp cưới.
            </span>
          </label>
          {status === "error" && (
            <p className="error">{errorMessage} Bạn vui lòng thử lại nhé.</p>
          )}
          <Button type="submit" disabled={status === "loading"}>
            {status === "loading" ? "ĐANG GỬI..." : "GỬI XÁC NHẬN"}{" "}
            <Send size={14} />
          </Button>
          <small className="local-note">
            Chỉ lời chúc bạn đồng ý công khai mới xuất hiện trên thiệp.
          </small>
        </form>
      )}
    </RSVPCard>
  );
}

function GalleryCarousel({
  imageUrls
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const slides = [
    {
      slotId: "gallery-1",
      caption: "a day to remember",
      alt: "Ảnh cưới của Anh và Xinh"
    },
    {
      slotId: "gallery-2",
      caption: "just the two of us",
      alt: "Khoảnh khắc của Anh và Xinh"
    },
    {
      slotId: "gallery-3",
      caption: "happily ever after",
      alt: "Kỷ niệm ngày cưới của Anh và Xinh"
    }
  ] as const;
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const activeSlide = slides[activeIndex];
  const move = (direction: number) =>
    setActiveIndex(
      (index) => (index + direction + slides.length) % slides.length
    );

  return (
    <Carousel
      role="region"
      aria-roledescription="carousel"
      aria-label="Bộ sưu tập ảnh cưới"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const end = event.changedTouches[0]?.clientX;
        if (start !== null && end !== undefined && Math.abs(end - start) > 40) {
          move(end < start ? 1 : -1);
        }
        touchStart.current = null;
      }}
    >
      <Photo className="slide-photo">
        <div className={`slide-scene scene-${activeIndex + 1}`}>
          <span>
            YOUR
            <br />
            PHOTO
          </span>
          <WeddingPhoto
            slotId={activeSlide.slotId}
            src={imageUrls[activeSlide.slotId]}
            alt={activeSlide.alt}
            eager
          />
        </div>
        <div className="photo-caption">{activeSlide.caption}</div>
      </Photo>
      <div className="carousel-controls">
        <button type="button" aria-label="Ảnh trước" onClick={() => move(-1)}>
          <ChevronLeft size={20} />
        </button>
        <div className="carousel-dots" aria-label="Chọn ảnh">
          {slides.map((slide, index) => (
            <button
              key={slide.slotId}
              type="button"
              aria-label={`Ảnh ${index + 1} trên ${slides.length}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <span aria-live="polite">
          {activeIndex + 1} / {slides.length}
        </span>
        <button
          type="button"
          aria-label="Ảnh tiếp theo"
          onClick={() => move(1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </Carousel>
  );
}

type PublicWish = { name: string; message: string };

function GuestWishes() {
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let active = true;
    void fetch("/api/wishes")
      .then(async (response) => {
        if (!response.ok) return;
        const result = (await response.json()) as { wishes?: PublicWish[] };
        if (active && Array.isArray(result.wishes)) {
          setWishes(result.wishes);
          setAvailable(true);
        }
      })
      .catch((error: unknown) =>
        console.error("Could not load guest wishes.", error)
      );
    return () => {
      active = false;
    };
  }, []);

  return (
    <Section id="wishes">
      <Center>
        <Eyebrow>CHAPTER 05 · KIND WORDS</Eyebrow>
        <Heading>
          Lời thương <i>gửi lại</i>
        </Heading>
        {wishes.length ? (
          <WishList>
            {wishes.map((wish, index) => (
              <blockquote key={`${wish.name}-${index}`}>
                <span>“{wish.message}”</span>
                <cite>— {wish.name}</cite>
              </blockquote>
            ))}
          </WishList>
        ) : (
          <p className="section-lead">
            {available
              ? "Những lời chúc đầu tiên sẽ được gửi tại đây."
              : "Lời chúc sẽ xuất hiện tại đây sau khi kết nối danh sách chia sẻ từ Google Sheets."}
          </p>
        )}
      </Center>
    </Section>
  );
}

function MusicPlayer({ isActive }: { isActive: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [tracks, setTracks] = useState<Pick<MusicTrack, "url" | "title">[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isActive) return;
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
  }, [isActive]);

  useEffect(() => {
    if (!tracks.length) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = tracks[activeIndex]?.url ?? tracks[0].url;
    audio.load();
    void audio.play().then(
      () => {
        setIsPlaying(true);
        setMessage("");
      },
      () => {
        setIsPlaying(false);
        setMessage("Chạm nút phát để bật nhạc.");
      }
    );
  }, [tracks, activeIndex]);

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

  if (!tracks.length) return null;
  return (
    <MusicWidget>
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setActiveIndex((index) => (index + 1) % tracks.length)}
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
const StoryPhoto = styled.div`
  background: #fffdf9;
  padding: 10px 10px 34px;
  box-shadow: 0 12px 25px #765b5714;
  small {
    display: block;
    text-align: center;
    font-size: 13px;
    letter-spacing: 0.08em;
    margin-top: 10px;
    color: #ad8582;
  }
  .scene-two,
  .scene-three {
    position: relative;
    overflow: hidden;
  }
  .scene-two > img,
  .scene-three > img {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .scene-two.has-image > span,
  .scene-three.has-image > span {
    visibility: hidden;
  }
  .scene-two,
  .scene-three {
    height: 230px;
    display: grid;
    place-items: center;
    background: linear-gradient(140deg, #d9c4c0, #b99d98);
    color: #fff;
    font:
      18px "Cormorant Garamond",
      serif;
    letter-spacing: 0.2em;
  }
  .scene-three {
    background: linear-gradient(140deg, #c9d3c1, #8e9d8d);
  }
  .scene-two,
  .scene-three {
    position: relative;
    overflow: hidden;
  }
  .scene-two > img,
  .scene-three > img {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .scene-two.has-image > span,
  .scene-three.has-image > span {
    visibility: hidden;
  }
  @media (max-width: 720px) {
    .scene-two,
    .scene-three {
      height: 170px;
    }
  }
`;
export default function App({
  initialImageUrls = {}
}: {
  initialImageUrls?: Partial<Record<ImageSlotId, string>>;
}) {
  const [opened, setOpened] = useState(false);
  const [imageUrls, setImageUrls] =
    useState<Partial<Record<ImageSlotId, string>>>(initialImageUrls);
  const contentRef = useRef<HTMLDivElement>(null);
  const dateText = "Chủ Nhật, 14 tháng 03 năm 2027";
  useEffect(() => {
    let active = true;

    async function loadImages() {
      try {
        const images = await loadManagedImageUrls();
        if (active) setImageUrls(images);
        if (active && Object.keys(images).length > 0) {
          try {
            window.localStorage.setItem(
              "wedding-image-urls",
              JSON.stringify(images)
            );
          } catch (error) {
            console.warn("Could not cache wedding image URLs.", error);
          }
        }
      } catch (error) {
        console.error("Could not load wedding images.", error);
      }
    }

    void loadImages();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    if (opened) {
      content.removeAttribute("inert");
    } else {
      content.setAttribute("inert", "");
    }
  }, [opened]);
  return (
    <Page $locked={!opened}>
      {!opened && (
        <Envelope
          imageUrls={imageUrls}
          onOpen={() => {
            setOpened(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      <div ref={contentRef}>
        <Hero id="top" data-visible={opened}>
          <div className="hero-layout">
            <div className="hero-copy">
              <p className="hero-welcome">WELCOME TO OUR WEDDING</p>
              <h1 className="hero-names">Anh &amp; Xinh</h1>
              <div className="hero-invitation">
                <div className="hero-message">
                  <p>Gửi đến gia đình và bạn bè thân thương của chúng mình!</p>
                  <p>
                    Cảm ơn bạn đã dành thời gian quý báu để cùng chúng mình
                    chung vui trong ngày đặc biệt này.
                  </p>
                  <p>
                    Chúng mình vô cùng biết ơn vì luôn có sự đồng hành và ủng hộ
                    của bạn, và thật vinh hạnh khi được chia sẻ niềm hạnh phúc
                    của chúng mình cùng bạn.
                  </p>
                </div>
                <p className="hero-final">
                  Trân trọng kính mời bạn đến dự lễ cưới của chúng mình.
                </p>
              </div>
            </div>
            <div className="hero-carousel">
              <StackedPhotoCarousel isActive={opened} />
            </div>
          </div>
          <a className="hero-scroll" href="#story">
            <span>KÉO XUỐNG KHÁM PHÁ THIỆP</span>
            <ChevronDown size={14} strokeWidth={1.4} aria-hidden="true" />
          </a>
        </Hero>
        <WeddingCeremony />
        <Marquee>
          <span>
            MADE WITH LOVE ✳ ANH & XINH ✳ 14.03.2027 ✳ MADE WITH LOVE ✳ ANH &
            XINH ✳ 14.03.2027 ✳
          </span>
        </Marquee>
        <Section id="story">
          <Center>
            <Eyebrow>CHAPTER 01 · OUR STORY</Eyebrow>
            <Heading>
              Một chút tình yêu,
              <br />
              <i>một đời thương nhau.</i>
            </Heading>
            <p className="section-lead">
              Có những cuộc gặp gỡ tưởng chừng rất tình cờ, nhưng hóa ra lại là
              khởi đầu của điều tuyệt vời nhất.
            </p>
          </Center>
          <StoryGrid>
            <StoryPhoto className="story-a">
              <div className="scene-two">
                <span>
                  PHOTO
                  <br />
                  01
                </span>
                <WeddingPhoto
                  slotId="story-1"
                  src={imageUrls["story-1"]}
                  alt="Khoảnh khắc đầu tiên trong chuyện tình của Anh và Xinh"
                />
              </div>
              <small>THE DAY WE MET</small>
            </StoryPhoto>
            <StoryText className="story-text">
              <Script>Once upon a time...</Script>
              <h3>
                Từ hai người xa lạ,
                <br />
                thành một gia đình.
              </h3>
              <p>
                Tụi mình đã cùng đi qua những ngày bình thường nhất, gom góp
                những khoảnh khắc nhỏ bé thành một câu chuyện thật đáng yêu. Và
                giờ đây, tụi mình muốn viết tiếp câu chuyện ấy — cùng nhau, mãi
                về sau.
              </p>
              <span className="hand-date">14 tháng 03, 2027 ♡</span>
            </StoryText>
            <StoryPhoto className="story-b">
              <div className="scene-three">
                <span>
                  PHOTO
                  <br />
                  02
                </span>
                <WeddingPhoto
                  slotId="story-2"
                  src={imageUrls["story-2"]}
                  alt="Kỷ niệm của Anh và Xinh"
                />
              </div>
              <small>OUR LITTLE WORLD</small>
            </StoryPhoto>
          </StoryGrid>
          <Doodle>♡</Doodle>
        </Section>
        <Section $soft id="details">
          <Center>
            <Eyebrow>CHAPTER 02 · THE BIG DAY</Eyebrow>
            <Heading>
              Ngày mình <i>chung đôi</i>
            </Heading>
            <p className="section-lead">
              Một ngày đặc biệt sẽ trọn vẹn hơn khi có những người thân yêu cùng
              hiện diện.
            </p>
            <Script className="date-script">{dateText}</Script>
            <Countdown />
          </Center>
          <DetailsGrid>
            <Detail>
              <div className="detail-icon">
                <CalendarDays />
              </div>
              <Eyebrow>WHEN</Eyebrow>
              <h3>Chủ Nhật</h3>
              <p>14 tháng 03, 2027</p>
              <span>Đón khách · 17:00</span>
            </Detail>
            <Detail>
              <div className="detail-icon">
                <Clock3 />
              </div>
              <Eyebrow>TIME</Eyebrow>
              <h3>Tiệc cưới</h3>
              <p>17:30 – 21:00</p>
              <span>Rất mong bạn đến đúng giờ</span>
            </Detail>
            <Detail>
              <div className="detail-icon">
                <MapPin />
              </div>
              <Eyebrow>WHERE</Eyebrow>
              <h3>Diamond Place 3</h3>
              <p>333 Nguyễn Văn Luông, phường Phú Lâm, Hồ Chí Minh</p>
              <span>Địa điểm tổ chức tiệc cưới</span>
            </Detail>
          </DetailsGrid>
          <Center>
            <OutlineButton
              onClick={() =>
                window.open(
                  "https://maps.app.goo.gl/FZy8cqXpXVY5Sgv8A",
                  "_blank"
                )
              }
            >
              TÌM ĐƯỜNG ĐẾN TIỆC <ArrowUpRight size={15} />
            </OutlineButton>
          </Center>
        </Section>
        <Section id="gallery">
          <Center>
            <Eyebrow>CHAPTER 03 · LITTLE MOMENTS</Eyebrow>
            <Heading>
              Những ngày <i>thương nhớ</i>
            </Heading>
            <p className="section-lead">
              Một vài khung hình nhỏ, lưu lại những điều thật to.
            </p>
          </Center>
          <GalleryCarousel imageUrls={imageUrls} />
          <Center>
            <Script>More memories are on the way...</Script>
          </Center>
        </Section>
        <Section $soft id="rsvp">
          <Center>
            <Eyebrow>CHAPTER 04 · YOU ARE INVITED</Eyebrow>
            <Heading>
              Đừng quên <i>đến nhé!</i>
            </Heading>
            <p className="section-lead">
              Tụi mình đã dành riêng một chỗ cho bạn.
            </p>
            <RSVP />
          </Center>
        </Section>
        <GuestWishes />
        <HouseScene />
        <Footer>
          <div className="footer-flower">✿</div>
          <Script>With all our love</Script>
          <h2>
            Anh <i>&</i> Xinh
          </h2>
          <p>14 · 03 · 2027</p>
          <small>THANK YOU FOR BEING PART OF OUR STORY ♡</small>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            BACK TO TOP ↑
          </button>
        </Footer>
        <MusicPlayer isActive={opened} />
      </div>
    </Page>
  );
}
function HouseScene() {
  return (
    <HouseSection aria-label="Lời chào từ cô dâu chú rể">
      <Center>
        <Eyebrow>OUR LITTLE HOME</Eyebrow>
        <Heading>
          Hẹn gặp bạn <i>ở ngày vui</i>
        </Heading>
        <p className="section-lead">Tụi mình đang đợi bạn đến chung vui!</p>
      </Center>
      <div className="scene" aria-hidden="true">
        <div className="cloud cloud-one" />
        <div className="cloud cloud-two" />
        <div className="house">
          <div className="roof" />
          <div className="house-body">
            <div className="window window-left" />
            <div className="window window-right" />
            <div className="door">
              <span className="doorknob" />
            </div>
          </div>
          <div className="step" />
        </div>
        <div className="couple">
          <div className="person groom">
            <span className="head" />
            <span className="body" />
          </div>
          <div className="person bride">
            <span className="head" />
            <span className="body" />
            <span className="veil" />
          </div>
        </div>
        <span className="greeting">♡</span>
      </div>
    </HouseSection>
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
const Hero = styled.section`
  --hero-burgundy: #801b29;
  --hero-wine: #701323;
  --hero-rose: #c58e93;
  --hero-brown: #593c32;
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(32px, 6vh, 72px) clamp(24px, 6vw, 100px);
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: #f5ede6 url("/images/hero-silk-background.webp") center / cover
    no-repeat;

  .hero-layout {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr);
    align-items: center;
    column-gap: clamp(40px, 5vw, 80px);
    width: min(100%, 1440px);
    margin: 0 auto;
  }
  .hero-copy {
    width: 100%;
    max-width: 650px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    grid-column: 1;
    justify-self: center;
  }
  .hero-carousel {
    grid-column: 2;
    justify-self: center;
    width: 100%;
  }
  .hero-invitation {
    width: 100%;
    max-width: 640px;
    text-align: center;
  }
  .hero-welcome {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(14px, 2vw, 24px);
    margin: 0 auto 32px;
    padding: 0;
    color: var(--hero-burgundy);
    font:
      500 clamp(13px, 1.3vw, 22px)/1.4 "Cormorant Garamond",
      serif;
    letter-spacing: 4px;
    white-space: nowrap;
    &::before,
    &::after {
      content: "";
      width: clamp(24px, 4vw, 65px);
      height: 1px;
      flex: 0 0 auto;
      background: var(--hero-burgundy);
      opacity: 0.6;
    }
  }
  .hero-names {
    margin: 0 0 clamp(36px, 3vw, 44px);
    color: var(--hero-burgundy);
    font:
      italic 500 clamp(60px, 8vw, 132px)/1.1 "Cormorant Garamond",
      serif;
    letter-spacing: -2px;
    white-space: nowrap;
  }
  .hero-message {
    max-width: 640px;
    margin: 0 auto;
    color: var(--hero-brown);
    font:
      500 clamp(18px, 1.45vw, 24px)/1.48 "Cormorant Garamond",
      serif;
    p {
      margin: 0 0 14px;
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
  .hero-final {
    margin: 20px 0 0;
    color: var(--hero-burgundy);
    font:
      italic 500 clamp(23px, 1.7vw, 25px)/1.5 "Cormorant Garamond",
      serif;
  }
  .hero-scroll {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: clamp(22px, 3.5vh, 38px);
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: #a18a80;
    font:
      500 10px/1.4 "Montserrat",
      sans-serif;
    letter-spacing: 0.15em;
    text-decoration: none;
    transform: translateX(-50%);
    transition: color 0.2s ease;
    &:hover {
      color: var(--hero-burgundy);
    }
    svg {
      color: var(--hero-rose);
    }
  }

  &[data-visible="true"] {
    .hero-welcome {
      animation: hero-content-enter 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .hero-names {
      animation: hero-content-enter 800ms 100ms cubic-bezier(0.22, 1, 0.36, 1)
        both;
    }
    .hero-invitation {
      animation: hero-content-enter 800ms 300ms cubic-bezier(0.22, 1, 0.36, 1)
        both;
    }
    .hero-carousel {
      animation: hero-content-enter 900ms 180ms cubic-bezier(0.22, 1, 0.36, 1)
        both;
    }
  }

  @keyframes hero-content-enter {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 760px) {
    padding: clamp(32px, 6vw, 56px) clamp(24px, 6vw, 100px);
    flex-direction: column;
    align-items: stretch;
    .hero-layout {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0;
      text-align: center;
    }
    .hero-copy {
      display: contents;
    }
    .hero-welcome,
    .hero-names,
    .hero-invitation {
      width: 100%;
      max-width: 650px;
    }
    .hero-welcome {
      order: 0;
      gap: clamp(8px, 2.4vw, 16px);
      margin-bottom: 24px;
      letter-spacing: clamp(2px, 0.6vw, 3px);
      &::before,
      &::after {
        width: clamp(16px, 5vw, 32px);
      }
    }
    .hero-names {
      order: 1;
      font-size: clamp(50px, 11vw, 76px);
      margin-bottom: clamp(24px, 5vw, 36px);
    }
    .hero-carousel {
      order: 2;
      margin-bottom: 32px;
    }
    .hero-invitation {
      order: 3;
    }
    .hero-message {
      font-size: clamp(18px, 4.7vw, 22px);
      line-height: 1.48;
    }
    .hero-final {
      font-size: clamp(19px, 5.5vw, 23px);
    }
    .hero-scroll {
      position: static;
      width: fit-content;
      align-self: center;
      margin: 28px auto 0;
      transform: none;
    }
  }
  @media (max-width: 600px) {
    .hero-names {
      font-size: clamp(48px, 12vw, 64px);
      letter-spacing: -1.5px;
    }
    .hero-welcome {
      letter-spacing: 2px;
      &::before,
      &::after {
        width: clamp(12px, 4vw, 22px);
      }
    }
    .hero-message {
      font-size: clamp(18px, 4.8vw, 20px);
      line-height: 1.48;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &[data-visible="true"] {
      .hero-welcome,
      .hero-names,
      .hero-invitation,
      .hero-carousel {
        animation: none;
        opacity: 1;
        transform: none;
      }
    }
  }
`;
const Photo = styled.div`
  background: #fffdf9;
  padding: 10px 10px 38px;
  box-shadow: 0 12px 30px #765b571c;
  position: relative;
  transform: rotate(3deg);
  .photo-caption {
    position: absolute;
    bottom: 10px;
    left: 0;
    right: 0;
    text-align: center;
    font:
      19px "Caveat",
      cursive;
    color: #9d7775;
  }
  .scene-one,
  .scene-four,
  .scene-five,
  .scene-six {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #fffaf5;
    font:
      500 19px "Cormorant Garamond",
      serif;
    letter-spacing: 0.15em;
    background: linear-gradient(145deg, #d6c3bc, #9d827c 48%, #e7c9c6);
    position: relative;
    overflow: hidden;
  }
  .scene-one > img,
  .scene-four > img,
  .scene-five > img,
  .scene-six > img {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .scene-one.has-image > span,
  .scene-one.has-image > small,
  .scene-four.has-image > span,
  .scene-five.has-image > span,
  .scene-six.has-image > span {
    visibility: hidden;
  }
  .scene-one:before,
  .scene-four:before,
  .scene-five:before,
  .scene-six:before {
    content: "";
    position: absolute;
    z-index: 2;
    inset: 12px;
    border: 1px solid #ffffff80;
    pointer-events: none;
  }
  .scene-one small {
    position: absolute;
    bottom: 24px;
    font:
      13px "Noto Sans",
      sans-serif;
    letter-spacing: 0.2em;
  }
`;
const Marquee = styled.div`
  overflow: hidden;
  background: #dce6d6;
  color: #71806e;
  padding: 13px 0;
  white-space: nowrap;
  font-size: 13px;
  letter-spacing: 0.1em;
  & span {
    display: block;
    animation: marquee 32s linear infinite;
  }
  @keyframes marquee {
    to {
      transform: translateX(-35%);
    }
  }
`;
const Center = styled.div`
  text-align: center;
  max-width: 700px;
  margin: 0 auto;
  .section-lead {
    font-size: 13px;
    line-height: 2;
    color: #927c75;
    max-width: 490px;
    margin: 0 auto 28px;
  }
  .date-script {
    font-size: 26px;
    display: block;
    margin: 22px 0 20px;
  }
`;
const StoryGrid = styled.div`
  max-width: 900px;
  margin: 80px auto 0;
  display: grid;
  grid-template-columns: 1fr 1.1fr 1fr;
  gap: 35px;
  align-items: center;
  .story-a {
    transform: rotate(-7deg);
    margin-top: -35px;
  }
  .story-b {
    transform: rotate(6deg);
    margin-top: 50px;
  }
  .story-a,
  .story-b {
    background: #fff;
    padding: 10px 10px 34px;
    box-shadow: 0 12px 25px #765b5714;
  }
  .story-a small,
  .story-b small {
    display: block;
    text-align: center;
    font-size: 13px;
    letter-spacing: 0.08em;
    margin-top: 10px;
    color: #ad8582;
  }
  .scene-two,
  .scene-three {
    height: 230px;
    display: grid;
    place-items: center;
    background: linear-gradient(140deg, #d9c4c0, #b99d98);
    color: #fff;
    font:
      18px "Cormorant Garamond",
      serif;
    letter-spacing: 0.2em;
  }
  .scene-three {
    background: linear-gradient(140deg, #c9d3c1, #8e9d8d);
  }
  @media (max-width: 720px) {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 55px;
    .story-a,
    .story-b {
      margin: 0;
    }
    .story-a .scene-two,
    .story-b .scene-three {
      height: 170px;
    }
    .story-text {
      grid-column: 1/-1;
      grid-row: 1;
      text-align: center;
    }
  }
`;
const StoryText = styled.div`
  padding: 20px 0;
  Script {
    font-size: 30px;
  }
  h3 {
    font:
      500 35px/1.05 "Cormorant Garamond",
      serif;
    color: #765b57;
    margin: 10px 0 15px;
  }
  p {
    font-size: 13px;
    line-height: 2.1;
    color: #927c75;
  }
  .hand-date {
    font:
      20px "Caveat",
      cursive;
    color: #b7838b;
  }
`;
const Doodle = styled.div`
  font:
    80px "Cormorant Garamond",
    serif;
  color: #e7c6ca;
  text-align: center;
  margin-top: 50px;
`;
const CountGrid = styled.div`
  display: flex;
  justify-content: center;
  gap: clamp(12px, 4vw, 40px);
  margin: 25px auto 65px;
`;
const CountUnit = styled.div`
  width: 76px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  strong {
    font:
      500 48px "Cormorant Garamond",
      serif;
    color: #8e6d6a;
  }
  span {
    font-size: 13px;
    letter-spacing: 0.08em;
    color: #ad8582;
  }
`;
const DetailsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  max-width: 960px;
  margin: 0 auto 45px;
  @media (max-width: 680px) {
    grid-template-columns: 1fr;
    max-width: 360px;
  }
`;
const Detail = styled.div`
  background: #fffaf5;
  border: 1px solid #eadbd2;
  padding: 32px 20px;
  text-align: center;
  min-height: 230px;
  .detail-icon {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #f3e1e0;
    color: #b7838b;
    display: grid;
    place-items: center;
    margin: 0 auto 18px;
  }
  p {
    font:
      20px "Cormorant Garamond",
      serif;
    color: #765b57;
    margin: 8px 0;
  }
  h3 {
    font:
      500 27px "Cormorant Garamond",
      serif;
    color: #765b57;
    margin: 7px 0;
  }
  span {
    font-size: 13px;
    color: #a18a81;
  }
  ${Eyebrow} {
    margin: 0;
  }
`;
const Carousel = styled.div`
  max-width: 560px;
  margin: 55px auto 0;
  &:focus-visible {
    outline: 2px solid #bd8991;
    outline-offset: 10px;
  }
  .slide-photo {
    width: min(440px, 88%);
    margin: 0 auto;
    transform: rotate(-2deg);
  }
  .slide-scene {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    height: clamp(300px, 55vw, 460px);
    color: #fffaf5;
    background: linear-gradient(140deg, #d9c6ca, #b18491);
    font:
      500 19px "Cormorant Garamond",
      serif;
    letter-spacing: 0.15em;
  }
  .slide-scene.scene-2 {
    background: linear-gradient(140deg, #c4b2ad, #927a75);
  }
  .slide-scene.scene-3 {
    background: linear-gradient(140deg, #c9d5c3, #879782);
  }
  .slide-scene > img {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .slide-scene.has-image > span {
    visibility: hidden;
  }
  .carousel-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    margin: 28px auto 0;
    color: #806a63;
    font-size: 13px;
  }
  .carousel-controls > button,
  .carousel-dots button {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border: 1px solid #d9bfc0;
    border-radius: 50%;
    background: #fffaf5;
    color: #806a63;
  }
  .carousel-dots {
    display: flex;
    gap: 9px;
  }
  .carousel-dots button {
    width: 12px;
    height: 12px;
    padding: 0;
  }
  .carousel-dots button[aria-current="true"] {
    border-color: #bd8991;
    background: #bd8991;
  }
  @media (max-width: 520px) {
    .slide-scene {
      height: 350px;
    }
    .carousel-controls {
      gap: 12px;
    }
  }
`;
const WishList = styled.div`
  width: min(760px, 100%);
  margin: 36px auto 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: 16px;
  blockquote {
    margin: 0;
    padding: 24px;
    border: 1px solid #e9d8d1;
    background: #fffaf5;
    color: #806a63;
    font:
      17px/1.8 "Noto Sans",
      sans-serif;
    text-align: left;
  }
  cite {
    display: block;
    margin-top: 12px;
    color: #ad8582;
    font-size: 14px;
    font-style: normal;
  }
`;
const HouseSection = styled(Section)`
  overflow: hidden;
  .scene {
    position: relative;
    width: min(720px, 100%);
    height: 340px;
    margin: 55px auto 0;
    overflow: hidden;
    border-radius: 220px 220px 18px 18px;
    background: linear-gradient(#dbe7e2 0 62%, #b8c8ae 62%);
  }
  .cloud {
    position: absolute;
    top: 55px;
    width: 90px;
    height: 25px;
    border-radius: 50%;
    background: #fffaf5c9;
  }
  .cloud::before,
  .cloud::after {
    content: "";
    position: absolute;
    bottom: 5px;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: inherit;
  }
  .cloud::before {
    left: 14px;
  }
  .cloud::after {
    right: 12px;
    width: 30px;
    height: 30px;
  }
  .cloud-one {
    left: 14%;
  }
  .cloud-two {
    top: 105px;
    right: 12%;
    transform: scale(0.7);
  }
  .house {
    position: absolute;
    bottom: 24px;
    left: 50%;
    width: 270px;
    height: 228px;
    transform: translateX(-50%);
  }
  .roof {
    position: absolute;
    top: 0;
    left: 4px;
    width: 262px;
    height: 130px;
    background: #b98584;
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
  }
  .house-body {
    position: absolute;
    right: 20px;
    bottom: 0;
    left: 20px;
    height: 145px;
    background: #fff4e8;
    border: 3px solid #bd9b8b;
  }
  .window {
    position: absolute;
    top: 28px;
    width: 42px;
    height: 48px;
    border: 4px solid #fffaf5;
    background: #c9d9d3;
    box-shadow: inset 0 0 0 2px #c5a394;
  }
  .window-left {
    left: 13px;
  }
  .window-right {
    right: 13px;
  }
  .door {
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 62px;
    height: 104px;
    transform-origin: left center;
    border: 3px solid #a47770;
    background: #c99a8a;
    animation: open-door 8s ease-in-out infinite;
  }
  .doorknob {
    position: absolute;
    top: 54%;
    right: 7px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f7df9d;
  }
  .step {
    position: absolute;
    bottom: -7px;
    left: 0;
    width: 100%;
    height: 9px;
    border-radius: 50%;
    background: #bd9b8b;
  }
  .couple {
    position: absolute;
    z-index: 2;
    bottom: 30px;
    left: 50%;
    display: flex;
    align-items: flex-end;
    gap: 10px;
    animation: couple-exit 8s ease-in-out infinite;
  }
  .person {
    position: relative;
    width: 45px;
    height: 100px;
  }
  .person .head {
    position: absolute;
    top: 4px;
    left: 12px;
    width: 23px;
    height: 26px;
    border-radius: 50%;
    background: #e8b99a;
  }
  .person .body {
    position: absolute;
    bottom: 0;
    left: 3px;
    width: 40px;
    height: 73px;
    border-radius: 22px 22px 8px 8px;
    background: #6d6967;
  }
  .groom::after {
    content: "";
    position: absolute;
    top: 35px;
    right: -7px;
    width: 20px;
    height: 7px;
    border-radius: 8px;
    background: #6d6967;
    transform-origin: left center;
    animation: groom-wave 0.8s ease-in-out infinite alternate;
  }
  .bride .body {
    left: 0;
    width: 46px;
    height: 72px;
    border-radius: 25px 25px 8px 8px;
    background: #fffaf5;
    clip-path: polygon(24% 0, 76% 0, 100% 100%, 0 100%);
  }
  .bride .veil {
    position: absolute;
    top: 7px;
    left: 6px;
    width: 36px;
    height: 49px;
    border-radius: 50% 50% 10px 10px;
    border: 2px solid #fffaf5;
  }
  .greeting {
    position: absolute;
    z-index: 3;
    right: calc(50% - 115px);
    bottom: 155px;
    color: #bd8991;
    font-size: 30px;
    animation: greeting-wave 1.2s ease-in-out infinite;
  }
  @keyframes open-door {
    0%,
    12%,
    100% {
      transform: perspective(350px) rotateY(0);
    }
    22%,
    78% {
      transform: perspective(350px) rotateY(-72deg);
    }
    90% {
      transform: perspective(350px) rotateY(0);
    }
  }
  @keyframes couple-exit {
    0%,
    18% {
      transform: translateX(-50%) translateY(8px) scale(0.82);
      opacity: 0;
    }
    34% {
      transform: translateX(-50%) translateY(0) translateX(-48px) scale(1);
      opacity: 1;
    }
    76%,
    100% {
      transform: translateX(-50%) translateY(0) translateX(-48px) scale(1);
      opacity: 1;
    }
  }
  @keyframes greeting-wave {
    0%,
    100% {
      transform: rotate(-10deg) scale(1);
    }
    50% {
      transform: rotate(12deg) scale(1.12);
    }
  }
  @keyframes groom-wave {
    from {
      transform: rotate(-15deg);
    }
    to {
      transform: rotate(-70deg);
    }
  }
  @media (max-width: 520px) {
    .scene {
      height: 290px;
    }
    .house {
      transform: translateX(-50%) scale(0.82);
      transform-origin: bottom center;
    }
    .couple {
      bottom: 25px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .door,
    .couple,
    .greeting,
    .groom::after {
      animation: none;
    }
    .door {
      transform: perspective(350px) rotateY(-72deg);
    }
    .couple {
      transform: translateX(-50%) translateX(-48px);
      opacity: 1;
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
const RSVPCard = styled.div`
  position: relative;
  max-width: 520px;
  margin: 45px auto 0;
  padding: 55px 48px 42px;
  background: #fffaf5;
  border: 1px solid #e9d8d1;
  box-shadow: 0 20px 60px #765b5710;
  text-align: left;
  .rsvp-stamp {
    position: absolute;
    right: 22px;
    top: 18px;
    width: 78px;
    height: 78px;
    border: 1px dashed #c99da0;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #bd8991;
    font-size: 13px;
    letter-spacing: 0.04em;
    transform: rotate(10deg);
  }
  h3 {
    font:
      500 42px "Cormorant Garamond",
      serif;
    color: #765b57;
    margin: 5px 0 8px;
  }
  .sub {
    font-size: 13px;
    line-height: 1.9;
    color: #927c75;
    margin-bottom: 28px;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 17px;
  }
  label {
    font-size: 13px;
    letter-spacing: 0.03em;
    color: #8d716b;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  input,
  textarea,
  select {
    width: 100%;
    border: 1px solid #e8d8d1;
    background: #fffdf9;
    padding: 12px 13px;
    color: #765b57;
    border-radius: 2px;
    outline: none;
    font-size: 13px;
  }
  input:focus,
  textarea:focus,
  select:focus {
    border-color: #bd8991;
  }
  textarea {
    resize: vertical;
  }
  .wish-consent {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
    line-height: 1.6;
  }
  .wish-consent input {
    flex: 0 0 18px;
    width: 18px;
    min-height: 18px;
    margin: 2px 0 0;
    accent-color: #bd8991;
  }
  .choice {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .choice button {
    border: 1px solid #e8d8d1;
    background: transparent;
    padding: 12px 7px;
    color: #927c75;
    font-size: 13px;
  }
  .choice button.active {
    border-color: #bd8991;
    background: #f8e9e8;
    color: #9d6e77;
  }
  .error {
    font-size: 13px;
    color: #b04e55;
  }
  .local-note {
    font-size: 13px;
    line-height: 1.6;
    color: #ad9890;
  }
  .success {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 30px 0;
    color: #9b7778;
  }
  .success b {
    font:
      28px "Cormorant Garamond",
      serif;
  }
  .success span {
    font-size: 13px;
  }
  @media (max-width: 520px) {
    padding: 48px 22px 30px;
    .rsvp-stamp {
      width: 68px;
      height: 68px;
      right: 10px;
      top: 10px;
    }
    h3 {
      font-size: 35px;
    }
  }
`;
const Success = styled.div.attrs({ className: "success" })``;
const Footer = styled.footer`
  padding: 80px 20px 45px;
  text-align: center;
  background: #ead6d5;
  color: #846a66;
  position: relative;
  .footer-flower {
    font-size: 45px;
    color: #b68b8e;
  }
  h2 {
    font:
      500 66px "Cormorant Garamond",
      serif;
    margin: 8px 0;
    color: #765b57;
  }
  h2 i {
    color: #b7838b;
    font-weight: 400;
  }
  p {
    font:
      16px "Cormorant Garamond",
      serif;
    letter-spacing: 0.2em;
  }
  small {
    font-size: 13px;
    letter-spacing: 0.08em;
  }
  button {
    display: block;
    margin: 32px auto 0;
    border: 0;
    border-bottom: 1px solid #b68b8e;
    background: none;
    padding: 0 0 7px;
    color: #846a66;
    font-size: 13px;
    letter-spacing: 0.08em;
  }
`;
