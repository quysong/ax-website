import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { styled } from "styled-components";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Heart,
  Landmark,
  MapPin,
  MousePointerClick,
  Pencil,
  Send,
  Users,
  Wine,
  X,
} from "lucide-react";
import type {
  ImageSlotId,
} from "./image-slots";
import type { WeddingGiftConfig } from "./wedding-config";
import type { PublicWish } from "./wishes";

export const WEDDING_EVENT = {
  isoDateTime: "2027-03-14T17:30:00+07:00",
  displayDateShort: "14.03.2027",
  displayDayMonth: "14.03",
  displayWeekday: "Chủ Nhật",
  displayFullDate: "Chủ Nhật, 14 tháng 03 năm 2027",
  receptionStart: "17:00",
  banquetTime: "17:30 – 21:00",
  venueName: "Diamond Place 3",
  venueAddress: "333 Nguyễn Văn Luông, phường Phú Lâm, Hồ Chí Minh",
  venueCity: "TP. Hồ Chí Minh",
  mapUrl: "https://maps.app.goo.gl/FZy8cqXpXVY5Sgv8A",
} as const;

const WEDDING_DATE_MS = new Date(WEDDING_EVENT.isoDateTime).getTime();

function HeartSolidIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
    </svg>
  );
}

function FlourishHeartSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 34"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 21C62 21 104 16 144 21C152 22 158 17 160 12C163 6 154 3 151 9C149 14 155 21 160 24C165 21 171 14 169 9C166 3 157 6 160 12C162 17 168 22 176 21C216 16 258 21 306 21"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GroomLineIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10.5 34V27.5C10.5 23.8 13.6 21 17.4 21H22.6C26.4 21 29.5 23.8 29.5 27.5V34"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M16.5 21.5L20 26L23.5 21.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 25L20 26.5L22.5 25L22.5 27.8L20 26.5L17.5 27.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BrideLineIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="12" r="5.2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M14.5 11C13 15 11.5 22 10 31.5M25.5 11C27 15 28.5 22 30 31.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M13 34C13.5 26 15.8 21.5 20 21.5C24.2 21.5 26.5 26 27 34"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M16.2 7.5C17.5 5.5 22.5 5.5 23.8 7.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DefaultGiftBoxArtwork() {
  return (
    <svg
      className="gift-box-svg"
      viewBox="0 0 280 240"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="140" cy="206" rx="92" ry="20" fill="rgba(145, 32, 49, 0.12)" />
      <ellipse
        cx="140"
        cy="204"
        rx="114"
        ry="26"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth="1.5"
      />
      {/* Box body */}
      <path d="M58 108L142 134V204L58 176V108Z" fill="#f7e2d4" />
      <path d="M142 134L222 108V176L142 204V134Z" fill="#f1d3c2" />
      {/* Box lid */}
      <path d="M52 94L140 68L228 94L142 124L52 94Z" fill="#fff4ec" />
      <path d="M52 94L142 124V138L52 108V94Z" fill="#f5dccb" />
      <path d="M142 124L228 94V108L142 138V124Z" fill="#ecc8b5" />
      {/* Burgundy ribbons */}
      <path d="M90 118L108 124V193L90 187V118Z" fill="#8b1727" />
      <path d="M174 123L192 117V186L174 192V123Z" fill="#73101e" />
      <path d="M92 82L110 77L194 106L176 112L92 82Z" fill="#9a1c2e" />
      <path d="M170 77L188 83L106 112L88 106L170 77Z" fill="#851525" />
      {/* Ribbon bow */}
      <path
        d="M140 96C116 62 76 58 76 82C76 100 108 102 140 96Z"
        fill="#a31f33"
      />
      <path
        d="M140 96C164 62 204 58 204 82C204 100 172 102 140 96Z"
        fill="#891627"
      />
      <path d="M134 94L108 134L122 138L142 100Z" fill="#9b1c2f" />
      <path d="M146 94L174 134L160 138L140 100Z" fill="#7d1322" />
      <circle cx="140" cy="95" r="10" fill="#72101e" />
      {/* Heart tag */}
      <g transform="translate(132 112) rotate(-10)">
        <rect
          x="0"
          y="0"
          width="34"
          height="46"
          rx="4"
          fill="#fff9f4"
          stroke="#981d2e"
          strokeWidth="1.6"
        />
        <circle cx="17" cy="7" r="2.2" fill="#981d2e" />
        <path
          d="M17 31C17 31 9.5 25.5 9.5 20.8C9.5 18.2 11.5 16.5 13.8 16.5C15.2 16.5 16.4 17.3 17 18.4C17.6 17.3 18.8 16.5 20.2 16.5C22.5 16.5 24.5 18.2 24.5 20.8C24.5 25.5 17 31 17 31Z"
          stroke="#981d2e"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
    </svg>
  );
}

/* ==========================================================================
   04 — SAVE THE DATE
   ========================================================================== */

const SaveDateSection = styled.section`
  --std-background: #fff8f5;
  --std-primary: #981331;
  --std-description: #713f35;
  --std-gold: #d5a458;
  --std-divider: #d8ab69;
  --std-label: #713f35;
  box-sizing: border-box;
  width: 100%;
  height: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background-color: var(--std-background);
  color: var(--std-primary);
  overflow: hidden;
  font-synthesis: none;
  text-rendering: optimizeLegibility;

  h2, p { margin: 0; padding: 0; }
  .std-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 960px;
    margin-inline: auto;
    text-align: center;
  }
  .std-title {
    color: var(--std-primary);
    font: 400 64px/1.3 "Great Vibes", cursive;
    letter-spacing: 0;
    word-spacing: .025em;
    white-space: nowrap;
    overflow: visible;
    opacity: 0;
  }
  .std-date {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 16px;
    margin-top: 24px;
    color: var(--std-primary);
    font: 500 40px/1.2 "Cormorant Garamond", serif;
    letter-spacing: .08em;
    font-variant-numeric: lining-nums;
    font-feature-settings: "lnum" 1;
  }
  .std-date-part { display: inline-block; opacity: 0; }
  .std-date-dot {
    position: relative;
    top: -.08em;
    display: inline-block;
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: var(--std-gold);
    opacity: 0;
  }
  .std-weekday {
    margin-top: 10px;
    color: var(--std-primary);
    font: 500 19px/1.4 "Cormorant Garamond", serif;
    letter-spacing: .28em;
    text-indent: .28em;
    text-transform: uppercase;
    opacity: 0;
  }
  .std-ring-divider {
    width: 100%;
    max-width: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 22px;
    margin-top: 24px;
  }
  .std-ring-divider-line {
    flex: 1;
    height: 1px;
    background-color: var(--std-divider);
    transform: scaleX(0);
  }
  .std-ring-icon {
    width: 40px;
    height: 32px;
    flex-shrink: 0;
    overflow: visible;
    color: var(--std-gold);
  }
  .std-ring-left, .std-ring-right { opacity: 0; }
  .std-message {
    width: 100%;
    max-width: 960px;
    margin-top: 20px;
    color: var(--std-description);
    font: 400 18px/1.65 "Tinos", serif;
    letter-spacing: .01em;
  }
  .std-message-row { display: block; opacity: 0; }
  .std-message-part { display: inline; }
  .std-countdown {
    width: 100%;
    max-width: 420px;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: start;
    text-align: center;
    margin-top: 36px;
  }
  .std-countdown-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    min-width: 0;
    opacity: 0;
  }
  .std-countdown-number {
    display: block;
    min-width: 2ch;
    margin: 0;
    padding: 0;
    color: var(--std-primary);
    font: 500 36px/1.15 "Cormorant Garamond", serif;
    letter-spacing: .015em;
    font-variant-numeric: lining-nums tabular-nums;
    font-feature-settings: "lnum" 1, "tnum" 1;
  }
  .std-countdown-item:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 5px;
    right: 0;
    width: 1px;
    height: 31px;
    background-color: var(--std-divider);
    opacity: 0;
  }
  .std-countdown-label {
    color: var(--std-label);
    font: 400 16px/1.4 "Tinos", serif;
  }

  &[data-entered="true"] .std-title { animation: std-rise 900ms cubic-bezier(.22,1,.36,1) both; }
  &[data-entered="true"] .std-date-part { animation: std-rise 700ms cubic-bezier(.22,1,.36,1) both; }
  &[data-entered="true"] .std-date-part:nth-child(1) { animation-delay: 300ms; }
  &[data-entered="true"] .std-date-part:nth-child(3) { animation-delay: 500ms; }
  &[data-entered="true"] .std-date-part:nth-child(5) { animation-delay: 700ms; }
  &[data-entered="true"] .std-date-dot { animation: std-fade 450ms ease both; }
  &[data-entered="true"] .std-date-dot:nth-child(2) { animation-delay: 400ms; }
  &[data-entered="true"] .std-date-dot:nth-child(4) { animation-delay: 600ms; }
  &[data-entered="true"] .std-weekday { animation: std-fade 600ms ease 650ms both; }
  &[data-entered="true"] .std-ring-left { animation: std-ring-left 900ms cubic-bezier(.22,1,.36,1) 850ms both; }
  &[data-entered="true"] .std-ring-right { animation: std-ring-right 900ms cubic-bezier(.22,1,.36,1) 850ms both; }
  &[data-entered="true"] .std-ring-divider-line { animation: std-line-open 650ms cubic-bezier(.22,1,.36,1) 1750ms both; }
  &[data-entered="true"] .std-message-row { animation: std-rise 850ms cubic-bezier(.22,1,.36,1) both; }
  &[data-entered="true"] .std-message-row:nth-child(1) { animation-delay: 1300ms; }
  &[data-entered="true"] .std-message-row:nth-child(2) { animation-delay: 1450ms; }
  &[data-entered="true"] .std-countdown-item { animation: std-rise 550ms cubic-bezier(.22,1,.36,1) both; }
  &[data-entered="true"] .std-countdown-item:nth-child(1) { animation-delay: 1700ms; }
  &[data-entered="true"] .std-countdown-item:nth-child(2) { animation-delay: 1820ms; }
  &[data-entered="true"] .std-countdown-item:nth-child(3) { animation-delay: 1940ms; }
  &[data-entered="true"] .std-countdown-item:nth-child(4) { animation-delay: 2060ms; }
  &[data-entered="true"] .std-countdown-item::after { animation: std-fade 450ms ease both; }
  &[data-entered="true"] .std-countdown-item:nth-child(1)::after { animation-delay: 1750ms; }
  &[data-entered="true"] .std-countdown-item:nth-child(2)::after { animation-delay: 1870ms; }
  &[data-entered="true"] .std-countdown-item:nth-child(3)::after { animation-delay: 1990ms; }
  .std-countdown-number[data-changed="true"] { animation: std-number-update 250ms cubic-bezier(.22,1,.36,1) both; }

  @keyframes std-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes std-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes std-ring-left { from { opacity: 0; transform: translateX(-12px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes std-ring-right { from { opacity: 0; transform: translateX(12px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes std-line-open { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes std-number-update { from { opacity: .25; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

  @media (max-width: 767px) {
    padding: 56px 20px;
    .std-title { font-size: 48px; line-height: 1.3; }
    .std-date { font-size: 32px; gap: 12px; margin-top: 20px; }
    .std-date-dot { width: 4px; height: 4px; }
    .std-weekday { font-size: 16px; letter-spacing: .24em; text-indent: .24em; margin-top: 8px; }
    .std-ring-divider { max-width: 230px; gap: 16px; margin-top: 20px; }
    .std-ring-icon { width: 34px; height: 27px; }
    .std-message { max-width: 360px; font-size: 16px; line-height: 1.65; margin-top: 18px; }
    .std-message-row { opacity: 1; }
    .std-message-part { display: block; opacity: 0; }
    &[data-entered="true"] .std-message-row:nth-child(1) .std-message-part:nth-child(1) { animation: std-rise 850ms cubic-bezier(.22,1,.36,1) 1300ms both; }
    &[data-entered="true"] .std-message-row:nth-child(1) .std-message-part:nth-child(2) { animation: std-rise 850ms cubic-bezier(.22,1,.36,1) 1450ms both; }
    &[data-entered="true"] .std-message-row:nth-child(2) .std-message-part:nth-child(1) { animation: std-rise 850ms cubic-bezier(.22,1,.36,1) 1600ms both; }
    &[data-entered="true"] .std-message-row:nth-child(2) .std-message-part:nth-child(2) { animation: std-rise 850ms cubic-bezier(.22,1,.36,1) 1750ms both; }
    .std-countdown { max-width: 340px; margin-top: 28px; }
    .std-countdown-number { font-size: 30px; }
    .std-countdown-label { font-size: 14px; }
    .std-countdown-item { gap: 4px; }
    .std-countdown-item:not(:last-child)::after { top: 4px; height: 26px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
    .std-title, .std-date-part, .std-date-dot, .std-weekday, .std-ring-left, .std-ring-right, .std-ring-divider-line, .std-message-row, .std-message-part, .std-countdown-item, .std-countdown-item::after { opacity: 1; transform: none; }
  }
`;

function computeCountdownParts(): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const diff = Math.max(0, WEDDING_DATE_MS - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

export function SaveTheDateSection(_props: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setTime(computeCountdownParts());
    const intervalId = window.setInterval(() => {
      setTime(computeCountdownParts());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const eventDate = new Date(WEDDING_EVENT.isoDateTime);
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric",
  }).formatToParts(eventDate);
  const datePart = (type: string) => dateParts.find((part) => part.type === type)?.value ?? "";
  const weekday = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", weekday: "long",
  }).format(eventDate);

  const units = [
    { key: "days", value: String(time.days).padStart(2, "0"), label: "Ngày" },
    { key: "hours", value: String(time.hours).padStart(2, "0"), label: "Giờ" },
    {
      key: "minutes",
      value: String(time.minutes).padStart(2, "0"),
      label: "Phút",
    },
    {
      key: "seconds",
      value: String(time.seconds).padStart(2, "0"),
      label: "Giây",
    },
  ];

  return (
    <SaveDateSection id="save-the-date" ref={sectionRef} aria-label="Save the Date" data-entered={entered ? "true" : "false"}>
      <div className="std-container">
        <h2 className="std-title">Save the Date</h2>
        <time className="std-date" dateTime={WEDDING_EVENT.isoDateTime}>
          <span className="std-date-part">{datePart("day")}</span>
          <span className="std-date-dot" aria-hidden="true" />
          <span className="std-date-part">{datePart("month")}</span>
          <span className="std-date-dot" aria-hidden="true" />
          <span className="std-date-part">{datePart("year")}</span>
        </time>
        <p className="std-weekday">{weekday}</p>
        <div className="std-ring-divider" aria-hidden="true">
          <span className="std-ring-divider-line" />
          <svg className="std-ring-icon" viewBox="0 0 40 32" fill="none">
            <ellipse className="std-ring-left" cx="15" cy="16" rx="10.5" ry="13" transform="rotate(38 15 16)" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse className="std-ring-right" cx="25" cy="16" rx="10.5" ry="13" transform="rotate(38 25 16)" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="std-ring-divider-line" />
        </div>
        <p className="std-message">
          <span className="std-message-row"><span className="std-message-part">Hạnh phúc đôi khi thật giản đơn, </span><span className="std-message-part">là được nắm tay người mình thương,</span></span>
          <span className="std-message-row"><span className="std-message-part">giữa những người thương mình, </span><span className="std-message-part">cùng viết tiếp chuyện tình trăm năm.</span></span>
        </p>
        <div className="std-countdown" role="timer" aria-label="Đếm ngược đến ngày cưới">
          {units.map((unit) => (
            <div className="std-countdown-item" key={unit.key}>
              <span className="std-countdown-number" key={unit.value} data-changed={entered ? "true" : "false"}>{unit.value}</span>
              <span className="std-countdown-label">{unit.label}</span>
            </div>
          ))}
        </div>
      </div>
    </SaveDateSection>
  );
}

/* ==========================================================================
   05 — NGÀY CHUNG ĐÔI
   ========================================================================== */

const WeddingDayStyled = styled.section<{ $backgroundUrl?: string }>`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(74px, 8.5vw, 118px) clamp(20px, 5vw, 72px);
  color: #5b2229;
  background: var(--wedding-section-bg);

  .day-inner {
    max-width: 1220px;
    margin: 0 auto;
  }

  .day-heading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(16px, 3vw, 32px);
    max-width: 760px;
    margin: 0 auto clamp(44px, 5.4vw, 66px);
  }

  .day-heading::before,
  .day-heading::after {
    content: "";
    flex: 1;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(136, 26, 40, 0.65),
      transparent
    );
  }

  .day-heading h2 {
    margin: 0;
    color: #851626;
    font:
      400 clamp(40px, 4.8vw, 60px) / 1.2 "Great Vibes",
      cursive;
    white-space: nowrap;
  }

  .day-layout {
    display: grid;
    grid-template-columns: minmax(340px, 1.02fr) 1px minmax(360px, 1fr);
    column-gap: clamp(38px, 5.4vw, 76px);
    row-gap: 36px;
    align-items: center;
  }

  .day-divider {
    width: 1px;
    height: 86%;
    min-height: 340px;
    background: rgba(133, 22, 38, 0.24);
  }

  .calendar-card {
    background: rgba(255, 250, 247, 0.82);
    border: 1px solid rgba(133, 22, 38, 0.14);
    border-radius: 22px;
    padding: clamp(24px, 3vw, 32px) clamp(20px, 2.8vw, 30px);
    box-shadow: 0 14px 36px rgba(128, 27, 41, 0.06);
  }

  .calendar-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 22px;
  }

  .calendar-head button {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #851626;
    transition: background 0.18s ease;
    &:hover {
      background: rgba(133, 22, 38, 0.08);
    }
  }

  .calendar-month {
    margin: 0;
    color: #851626;
    font:
      italic 600 clamp(22px, 2.3vw, 28px) / 1.2 "Cormorant Garamond",
      serif;
    text-align: center;
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px 4px;
    text-align: center;
  }

  .weekday {
    padding-bottom: 8px;
    color: #4f2c30;
    font:
      600 14px / 1.3 "Cormorant Garamond",
      serif;
    letter-spacing: 0.04em;
  }

  .weekday.sunday {
    color: #9e1b2d;
  }

  .day-cell {
    display: grid;
    place-items: center;
    height: 42px;
    color: #3d2428;
    font:
      500 18px / 1 "Cormorant Garamond",
      serif;
  }

  .day-cell.wedding-day {
    position: relative;
    color: #ffffff;
    font-weight: 700;
  }

  .wedding-heart-bg {
    position: absolute;
    width: 42px;
    height: 42px;
    color: #8e1526;
    filter: drop-shadow(0 4px 10px rgba(142, 21, 38, 0.28));
  }

  .wedding-day-num {
    position: relative;
    z-index: 1;
    margin-top: -2px;
  }

  .event-list {
    display: flex;
    flex-direction: column;
    gap: clamp(26px, 2.8vw, 34px);
  }

  .event-row {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }

  .event-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(239, 207, 210, 0.54);
    color: #851626;
    display: grid;
    place-items: center;
    flex: none;
  }

  .event-label {
    margin: 0 0 5px;
    color: #9b3744;
    font:
      600 13px / 1.3 "Montserrat",
      sans-serif;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .event-value {
    margin: 0;
    color: #6d1522;
    font:
      600 clamp(21px, 2.1vw, 26px) / 1.3 "Cormorant Garamond",
      serif;
  }

  .event-sub {
    margin: 6px 0 0;
    color: #5b3b3f;
    font:
      400 14px / 1.6 "Noto Sans",
      sans-serif;
    overflow-wrap: anywhere;
  }

  .direction-btn {
    margin-top: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 15px 36px;
    border-radius: 999px;
    background: linear-gradient(180deg, #98182a 0%, #74101f 100%);
    color: #ffffff;
    text-decoration: none;
    font:
      500 14px / 1 "Montserrat",
      sans-serif;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    box-shadow: 0 12px 26px rgba(120, 18, 32, 0.28);
    align-self: flex-start;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      filter 0.2s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 30px rgba(120, 18, 32, 0.34);
      filter: brightness(1.05);
    }

    &:focus-visible {
      outline: 2px solid #851626;
      outline-offset: 4px;
    }
  }

  @media (max-width: 880px) {
    padding: 58px 20px;

    .day-layout {
      grid-template-columns: 1fr;
      gap: 36px;
    }

    .day-divider {
      display: none;
    }

    .calendar-card {
      padding: 20px 14px 18px;
    }

    .event-list {
      gap: 24px;
      padding-inline: 2px;
    }

    .direction-btn {
      width: 100%;
    }
  }
`;

export function WeddingDaySection({
  imageUrls,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const [viewYear, setViewYear] = useState(2027);
  const [viewMonth, setViewMonth] = useState(2); // 0-indexed: 2 = March

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday-first offset (Monday = 0 ... Sunday = 6)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const cells: (number | null)[] = Array.from(
      { length: startOffset },
      () => null,
    );
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push(day);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const monthLabel = `Tháng ${String(viewMonth + 1).padStart(2, "0")} năm ${viewYear}`;
  const isWeddingMonth = viewYear === 2027 && viewMonth === 2;

  return (
    <WeddingDayStyled
      id="details"
      aria-labelledby="wedding-day-heading"
      $backgroundUrl={imageUrls["bg-wedding-day"]}
    >
      <div className="day-inner">
        <header className="day-heading">
          <h2 id="wedding-day-heading">Ngày chung đôi</h2>
        </header>

        <div className="day-layout">
          <div className="calendar-card" aria-label={`Lịch ${monthLabel}`}>
            <div className="calendar-head">
              <button
                type="button"
                aria-label="Tháng trước"
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <h3 className="calendar-month">{monthLabel}</h3>
              <button
                type="button"
                aria-label="Tháng sau"
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="calendar-grid">
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => (
                <div
                  key={day}
                  className={day === "CN" ? "weekday sunday" : "weekday"}
                >
                  {day}
                </div>
              ))}
              {calendarCells.map((day, idx) => {
                if (day === null) {
                  return <div className="day-cell" key={`empty-${idx}`} />;
                }
                const isWeddingDay = isWeddingMonth && day === 14;
                return (
                  <div
                    key={day}
                    className={
                      isWeddingDay ? "day-cell wedding-day" : "day-cell"
                    }
                    aria-label={
                      isWeddingDay ? "Ngày cưới 14 tháng 03 năm 2027" : undefined
                    }
                  >
                    {isWeddingDay && (
                      <svg
                        className="wedding-heart-bg"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fill="currentColor"
                          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                        />
                      </svg>
                    )}
                    <span className={isWeddingDay ? "wedding-day-num" : undefined}>
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="day-divider" aria-hidden="true" />

          <div className="event-list">
            <div className="event-row">
              <div className="event-icon" aria-hidden="true">
                <CalendarDays size={20} strokeWidth={1.7} />
              </div>
              <div>
                <p className="event-label">NGÀY CƯỚI</p>
                <p className="event-value">{WEDDING_EVENT.displayFullDate}</p>
              </div>
            </div>

            <div className="event-row">
              <div className="event-icon" aria-hidden="true">
                <Users size={20} strokeWidth={1.7} />
              </div>
              <div>
                <p className="event-label">ĐÓN KHÁCH</p>
                <p className="event-value">{WEDDING_EVENT.receptionStart}</p>
              </div>
            </div>

            <div className="event-row">
              <div className="event-icon" aria-hidden="true">
                <Wine size={20} strokeWidth={1.7} />
              </div>
              <div>
                <p className="event-label">TIỆC</p>
                <p className="event-value">{WEDDING_EVENT.banquetTime}</p>
              </div>
            </div>

            <div className="event-row">
              <div className="event-icon" aria-hidden="true">
                <MapPin size={20} strokeWidth={1.7} />
              </div>
              <div>
                <p className="event-label">ĐỊA ĐIỂM</p>
                <p className="event-value">{WEDDING_EVENT.venueName}</p>
                <p className="event-sub">{WEDDING_EVENT.venueAddress}</p>
              </div>
            </div>

            <a
              className="direction-btn"
              href={WEDDING_EVENT.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>CHỈ ĐƯỜNG</span>
              <ExternalLink size={15} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </WeddingDayStyled>
  );
}

/* ==========================================================================
   06 — OUR MEMORY / ALBUM "NHỮNG NGÀY THƯƠNG NHỚ"
   ========================================================================== */

/* ==========================================================================
   07 — RSVP "HẸN GẶP BẠN TẠI LỄ CƯỚI!"
   ========================================================================== */

const RsvpSectionStyled = styled.section<{ $backgroundUrl?: string }>`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(68px, 8vw, 110px) clamp(20px, 5vw, 72px);
  color: #5e1d26;
  background: var(--wedding-section-bg);

  .rsvp-inner {
    max-width: 1100px;
    margin: 0 auto;
  }

  .rsvp-header {
    text-align: center;
    margin-bottom: clamp(32px, 4.5vw, 48px);
  }

  .rsvp-header h2 {
    margin: 0;
    color: #5b1d25;
    font:
      italic 500 clamp(36px, 4.6vw, 56px) / 1.12 "Cormorant Garamond",
      serif;
  }

  .rsvp-header-flourish {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    max-width: 240px;
    margin: 12px auto 10px;
    color: #9e4854;
  }

  .rsvp-header-flourish::before,
  .rsvp-header-flourish::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(158, 72, 84, 0.4);
  }

  .rsvp-tagline {
    margin: 0;
    color: #8c3442;
    font:
      600 13px / 1.4 "Montserrat",
      sans-serif;
    letter-spacing: 0.24em;
    text-transform: uppercase;
  }

  .rsvp-stage {
    display: grid;
    grid-template-columns: minmax(170px, 0.72fr) minmax(300px, 1.36fr) minmax(170px, 0.72fr);
    gap: clamp(20px, 3vw, 44px);
    align-items: center;
  }

  .rsvp-aside {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    color: #6b242e;
  }

  .aside-quote {
    margin: 14px 0 12px;
    font:
      italic 500 clamp(19px, 1.8vw, 24px) / 1.45 "Cormorant Garamond",
      serif;
  }

  .aside-date {
    margin: 10px 0 4px;
    color: #841827;
    font:
      italic 600 clamp(32px, 3vw, 42px) / 1.1 "Cormorant Garamond",
      serif;
  }

  .aside-venue {
    margin: 0 0 6px;
    font:
      italic 500 clamp(22px, 2vw, 28px) / 1.2 "Cormorant Garamond",
      serif;
  }

  .aside-city {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font:
      italic 400 16px / 1.4 "Cormorant Garamond",
      serif;
    color: #7c3842;
  }

  .rsvp-card {
    position: relative;
    background: #fffcfa;
    border: 1px solid rgba(158, 72, 84, 0.16);
    border-radius: 16px;
    padding: clamp(30px, 4vw, 44px) clamp(22px, 4vw, 40px);
    box-shadow: 0 22px 54px rgba(114, 38, 48, 0.1);
    text-align: left;
  }

  .rsvp-stamp {
    position: absolute;
    top: 18px;
    right: 20px;
    width: 74px;
    height: 74px;
    border: 1px dashed rgba(158, 72, 84, 0.55);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #9e4854;
    font:
      600 11px / 1.25 "Montserrat",
      sans-serif;
    letter-spacing: 0.06em;
    transform: rotate(10deg);
    pointer-events: none;
  }

  .rsvp-seat {
    margin: 0 0 6px;
    color: #8c3442;
    font:
      600 13px / 1.3 "Montserrat",
      sans-serif;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }

  .rsvp-card h3 {
    margin: 0 0 10px;
    color: #5b1d25;
    font:
      500 clamp(32px, 3.6vw, 42px) / 1.1 "Cormorant Garamond",
      serif;
  }

  .rsvp-sub {
    margin: 0 0 24px;
    color: #6b4b4f;
    font:
      400 14px / 1.65 "Noto Sans",
      sans-serif;
    padding-right: 52px;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  label,
  .field-label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    color: #62262f;
    font:
      500 14px / 1.4 "Noto Sans",
      sans-serif;
  }

  input,
  select {
    width: 100%;
    min-height: 46px;
    padding: 10px 14px;
    border: 1px solid #e4cdd0;
    border-radius: 8px;
    background: #ffffff;
    color: #4f262b;
    font-size: 14px;
    outline: none;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
    &:focus {
      border-color: #9b4855;
      box-shadow: 0 0 0 3px rgba(155, 72, 85, 0.12);
    }
  }

  .choice {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .choice button {
    min-height: 46px;
    padding: 10px 12px;
    border: 1px solid #e4cdd0;
    border-radius: 8px;
    background: #ffffff;
    color: #6b4a4e;
    font-size: 14px;
    transition:
      background 0.18s ease,
      border-color 0.18s ease,
      color 0.18s ease;
  }

  .choice button.active {
    border-color: #b76f7a;
    background: #fae6e8;
    color: #7c1826;
    font-weight: 600;
  }

  .rsvp-submit {
    min-height: 48px;
    margin-top: 4px;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(180deg, #b57b84 0%, #9b616b 100%);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font:
      600 13px / 1 "Montserrat",
      sans-serif;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    transition: transform 0.18s ease, filter 0.18s ease;
    &:hover:not(:disabled) {
      transform: translateY(-1px);
      filter: brightness(1.04);
    }
    &:disabled {
      opacity: 0.65;
      cursor: wait;
    }
  }

  .rsvp-error {
    margin: 0;
    color: #b32638;
    font-size: 14px;
    line-height: 1.5;
  }

  .rsvp-success {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 10px;
    padding: 24px 12px;
    color: #7c1826;
  }

  .rsvp-success b {
    font:
      600 28px / 1.2 "Cormorant Garamond",
      serif;
  }

  .rsvp-success span {
    color: #6b4b4f;
    font-size: 14px;
  }

  .rsvp-reset {
    margin-top: 8px;
    padding: 9px 18px;
    border: 1px solid #d9b6bc;
    border-radius: 999px;
    background: transparent;
    color: #7c1826;
    font-size: 13px;
  }

  @media (max-width: 900px) {
    padding: 58px 18px;

    .rsvp-stage {
      grid-template-columns: 1fr;
      gap: 24px;
    }

    .rsvp-aside {
      display: none;
    }

    .rsvp-sub {
      padding-right: 0;
    }

    .rsvp-stamp {
      width: 62px;
      height: 62px;
      top: 12px;
      right: 12px;
      font-size: 10px;
    }

    .choice {
      grid-template-columns: 1fr;
    }
  }
`;

export function RsvpSection({
  imageUrls,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guests, setGuests] = useState("2");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setStatus("loading");
    setErrorMessage("");

    // When declining ("no"), always ignore guest count and send 0.
    const guestCount = attendance === "yes" ? Number(guests) : 0;
    const payload = {
      name: trimmedName,
      attendance,
      guests: guestCount,
      message: "",
      publishWish: false,
      submittedAt: new Date().toISOString(),
    };

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };
      if (!response.ok || result.ok !== true) {
        throw new Error(
          result.error ?? "Chưa gửi được xác nhận tham dự. Bạn vui lòng thử lại.",
        );
      }
      setStatus("success");
    } catch (error) {
      console.error("Could not submit RSVP.", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Chưa gửi được xác nhận tham dự.",
      );
      setStatus("error");
    }
  }

  return (
    <RsvpSectionStyled
      id="rsvp"
      aria-labelledby="rsvp-heading"
      $backgroundUrl={imageUrls["bg-rsvp"]}
    >
      <div className="rsvp-inner">
        <header className="rsvp-header">
          <h2 id="rsvp-heading">Hẹn gặp bạn tại lễ cưới!</h2>
          <div className="rsvp-header-flourish" aria-hidden="true">
            <Heart size={15} strokeWidth={1.6} />
          </div>
          <p className="rsvp-tagline">WE CAN&apos;T WAIT TO SEE YOU THERE!</p>
        </header>

        <div className="rsvp-stage">
          <aside className="rsvp-aside" aria-hidden="true">
            <svg width="54" height="44" viewBox="0 0 60 48" fill="none">
              <path
                d="M24 38C24 38 7 28 7 16.5C7 10.5 11.8 6.5 17 6.5C20.6 6.5 23.2 8.4 24.5 11C25.8 8.4 28.4 6.5 32 6.5C37.2 6.5 42 10.5 42 16.5C42 28 24 38 24 38Z"
                stroke="#8c2d3a"
                strokeWidth="1.4"
              />
              <path
                d="M40 36C40 36 29 29 29 21C29 17 32 14.5 35.5 14.5C37.8 14.5 39.4 15.7 40.2 17.4C41 15.7 42.6 14.5 44.9 14.5C48.4 14.5 51.4 17 51.4 21C51.4 29 40 36 40 36Z"
                stroke="#8c2d3a"
                strokeWidth="1.3"
              />
            </svg>
            <p className="aside-quote">
              Sẽ thật vui nếu có bạn cùng chung vui với chúng mình!
            </p>
            <svg width="110" height="12" viewBox="0 0 110 12" fill="none">
              <path
                d="M4 8C34 2 76 2 106 8"
                stroke="#9e4854"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </aside>

          <div className="rsvp-card">
            <div className="rsvp-stamp" aria-hidden="true">
              PLEASE
              <br />
              REPLY
              <Heart size={13} strokeWidth={1.7} />
            </div>

            <p className="rsvp-seat">WE SAVED YOU A SEAT</p>
            <h3>Hẹn gặp bạn nhé!</h3>
            <p className="rsvp-sub">
              Sự hiện diện của bạn là món quà quý giá với chúng mình. Hãy cho
              Anh &amp; Xinh biết bạn có thể đến chung vui nhé.
            </p>

            {status === "success" ? (
              <div className="rsvp-success" role="status">
                <Check size={32} strokeWidth={2} />
                <b>Cảm ơn bạn thật nhiều!</b>
                <span>
                  Xác nhận tham dự của bạn đã được ghi nhận thành công.
                </span>
                <button
                  type="button"
                  className="rsvp-reset"
                  onClick={() => {
                    setStatus("idle");
                    setName("");
                    setAttendance("yes");
                    setGuests("2");
                  }}
                >
                  Gửi thêm xác nhận khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <label>
                  Họ và tên
                  <input
                    required
                    maxLength={120}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Tên của bạn"
                  />
                </label>

                <div role="group" aria-label="Bạn sẽ đến chung vui chứ?">
                  <p className="field-label" style={{ marginBottom: 8 }}>
                    Bạn sẽ đến chung vui chứ?
                  </p>
                  <div className="choice">
                    <button
                      type="button"
                      className={attendance === "yes" ? "active" : ""}
                      aria-pressed={attendance === "yes"}
                      onClick={() => setAttendance("yes")}
                    >
                      ♡ Có, chắc chắn rồi
                    </button>
                    <button
                      type="button"
                      className={attendance === "no" ? "active" : ""}
                      aria-pressed={attendance === "no"}
                      onClick={() => setAttendance("no")}
                    >
                      Rất tiếc, mình bận
                    </button>
                  </div>
                </div>

                {attendance === "yes" && (
                  <label>
                    Số lượng khách
                    <select
                      value={guests}
                      onChange={(event) => setGuests(event.target.value)}
                    >
                      <option value="1">1 người</option>
                      <option value="2">2 người</option>
                      <option value="3">3 người</option>
                      <option value="4">4 người</option>
                    </select>
                  </label>
                )}

                {status === "error" && (
                  <p className="rsvp-error" role="alert">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="rsvp-submit"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "ĐANG GỬI..." : "GỬI XÁC NHẬN"}
                  <Send size={14} aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          <aside className="rsvp-aside" aria-hidden="true">
            <CalendarDays size={32} strokeWidth={1.4} color="#8c2d3a" />
            <p className="aside-date">{WEDDING_EVENT.displayDayMonth}</p>
            <p className="aside-venue">{WEDDING_EVENT.venueName}</p>
            <p className="aside-city">
              <MapPin size={15} strokeWidth={1.6} />
              <span>{WEDDING_EVENT.venueCity}</span>
            </p>
          </aside>
        </div>
      </div>
    </RsvpSectionStyled>
  );
}

/* ==========================================================================
   08 — GỬI LỜI CHÚC
   ========================================================================== */

const WishesSectionStyled = styled.section<{ $backgroundUrl?: string }>`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(68px, 8vw, 110px) clamp(20px, 5vw, 72px);
  color: #5e1d26;
  background: var(--wedding-section-bg);

  .wishes-inner {
    max-width: 1060px;
    margin: 0 auto;
  }

  .wishes-header {
    text-align: center;
    max-width: 600px;
    margin: 0 auto clamp(34px, 4.5vw, 50px);
  }

  .wishes-eyebrow {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    max-width: 340px;
    margin: 0 auto 10px;
    color: #8c2d3a;
    font:
      600 13px / 1.4 "Montserrat",
      sans-serif;
    letter-spacing: 0.22em;
    text-transform: uppercase;
  }

  .wishes-eyebrow::before,
  .wishes-eyebrow::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(140, 45, 58, 0.32);
  }

  .wishes-header h2 {
    margin: 0;
    color: #7c1826;
    font:
      500 clamp(40px, 5vw, 60px) / 1.12 "Cormorant Garamond",
      serif;
  }

  .wishes-heart-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    max-width: 200px;
    margin: 12px auto 14px;
    color: #851626;
  }

  .wishes-heart-divider::before,
  .wishes-heart-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.26);
  }

  .wishes-lead {
    margin: 0;
    color: #5f2d34;
    font:
      500 clamp(17px, 1.6vw, 20px) / 1.55 "Cormorant Garamond",
      serif;
  }

  .wishes-grid {
    display: grid;
    grid-template-columns: minmax(290px, 0.94fr) minmax(310px, 1.06fr);
    gap: clamp(20px, 3vw, 28px);
    align-items: stretch;
  }

  .wishes-card {
    background: rgba(255, 252, 251, 0.92);
    border: 1px solid rgba(158, 72, 84, 0.14);
    border-radius: 20px;
    padding: clamp(24px, 3.2vw, 32px);
    box-shadow: 0 18px 44px rgba(128, 36, 48, 0.07);
    display: flex;
    flex-direction: column;
  }

  .card-title {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin: 0 0 22px;
    color: #7c1826;
    font:
      600 clamp(22px, 2.2vw, 26px) / 1.2 "Cormorant Garamond",
      serif;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  textarea,
  input {
    width: 100%;
    padding: 13px 15px;
    border: 1px solid #e4cdd0;
    border-radius: 12px;
    background: #ffffff;
    color: #4f262b;
    font-size: 14px;
    outline: none;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
    &:focus {
      border-color: #851626;
      box-shadow: 0 0 0 3px rgba(133, 22, 38, 0.1);
    }
  }

  textarea {
    min-height: 132px;
    resize: vertical;
  }

  .wish-submit {
    min-height: 48px;
    margin-top: 4px;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(180deg, #98182a 0%, #74101f 100%);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font:
      500 15px / 1 "Noto Sans",
      sans-serif;
    box-shadow: 0 10px 24px rgba(120, 18, 32, 0.24);
    transition: transform 0.18s ease, filter 0.18s ease;
    &:hover:not(:disabled) {
      transform: translateY(-1px);
      filter: brightness(1.05);
    }
    &:disabled {
      opacity: 0.65;
      cursor: wait;
    }
  }

  .wish-feedback {
    margin: 2px 0 0;
    font-size: 14px;
    line-height: 1.5;
    color: #2f6c47;
  }

  .wish-feedback.error {
    color: #b32638;
  }

  .wish-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 360px;
    overflow-y: auto;
    padding-right: 4px;
  }

  .wish-item {
    display: grid;
    grid-template-columns: 42px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
    padding: 14px 16px;
    border: 1px solid rgba(158, 72, 84, 0.14);
    border-radius: 14px;
    background: #fffafa;
  }

  .wish-avatar {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #f8dfe2;
    color: #851626;
    display: grid;
    place-items: center;
    font:
      600 19px / 1 "Cormorant Garamond",
      serif;
    text-transform: uppercase;
  }

  .wish-meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 4px;
  }

  .wish-name {
    color: #721825;
    font:
      600 15px / 1.3 "Noto Sans",
      sans-serif;
    overflow-wrap: anywhere;
  }

  .wish-time {
    color: #9e7479;
    font-size: 13px;
    white-space: nowrap;
  }

  .wish-text {
    margin: 0;
    color: #54373b;
    font-size: 14px;
    line-height: 1.6;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .wish-empty {
    margin: auto 0;
    padding: 36px 16px;
    text-align: center;
    color: #8c6469;
    font-size: 14px;
    line-height: 1.7;
  }

  @media (max-width: 820px) {
    padding: 58px 18px;

    .wishes-grid {
      grid-template-columns: 1fr;
    }

    .wish-list {
      max-height: 420px;
    }
  }
`;

function formatWishTime(isoDate: string, nowMs: number | null): string {
  if (!isoDate || nowMs === null) return "";
  const parsed = Date.parse(isoDate);
  if (!Number.isFinite(parsed)) return "";
  const diffSeconds = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  if (diffSeconds < 60) return "Vừa xong";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ngày trước`;
  return new Date(parsed).toLocaleDateString("vi-VN");
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toLocaleUpperCase("vi") : "♡";
}

export function WishesSection({
  imageUrls,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    let active = true;
    void fetch("/api/wishes", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const result = (await response.json()) as { wishes?: PublicWish[] };
        if (active && Array.isArray(result.wishes)) {
          setWishes(result.wishes);
        }
      })
      .catch((error: unknown) =>
        console.error("Could not load guest wishes.", error),
      )
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) {
      setFeedback({
        text: "Vui lòng nhập đầy đủ tên và lời chúc của bạn nhé.",
        isError: true,
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, message: trimmedMessage }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        wish?: PublicWish;
        wishes?: PublicWish[];
      };
      if (!response.ok || result.ok !== true) {
        throw new Error(
          result.error ?? "Chưa thể gửi lời chúc lúc này. Bạn vui lòng thử lại.",
        );
      }

      setNowMs(Date.now());
      if (Array.isArray(result.wishes)) {
        setWishes(result.wishes);
      } else if (result.wish) {
        setWishes((current) => [result.wish as PublicWish, ...current]);
      }
      setName("");
      setMessage("");
      setFeedback({
        text: "Cảm ơn bạn đã gửi lời chúc yêu thương đến Hùng Anh & Mỹ Xinh!",
        isError: false,
      });
    } catch (error) {
      setFeedback({
        text:
          error instanceof Error
            ? error.message
            : "Chưa thể gửi lời chúc lúc này.",
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <WishesSectionStyled
      id="wishes"
      aria-labelledby="wishes-heading"
      $backgroundUrl={imageUrls["bg-wishes"]}
    >
      <div className="wishes-inner">
        <header className="wishes-header">
          <p className="wishes-eyebrow">WEDDING WISHES</p>
          <h2 id="wishes-heading">Gửi lời chúc</h2>
          <div className="wishes-heart-divider" aria-hidden="true">
            <Heart size={16} strokeWidth={1.6} />
          </div>
          <p className="wishes-lead">
            Hãy để lại lời chúc tốt đẹp dành cho chúng mình trong ngày trọng đại
            này nhé!
          </p>
        </header>

        <div className="wishes-grid">
          <div className="wishes-card">
            <h3 className="card-title">
              <Pencil size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>Để lại lời chúc của bạn</span>
            </h3>
            <form onSubmit={handleSubmit}>
              <label>
                <span className="sr-only">Lời chúc của bạn</span>
                <textarea
                  required
                  maxLength={1000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Nhập lời chúc của bạn..."
                />
              </label>

              <label>
                <span className="sr-only">Tên của bạn</span>
                <input
                  required
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Tên của bạn"
                />
              </label>

              <button
                type="submit"
                className="wish-submit"
                disabled={submitting}
              >
                <Send size={15} aria-hidden="true" />
                <span>{submitting ? "Đang gửi..." : "Gửi lời chúc"}</span>
              </button>

              {feedback && (
                <p
                  className={
                    feedback.isError ? "wish-feedback error" : "wish-feedback"
                  }
                  role={feedback.isError ? "alert" : "status"}
                >
                  {feedback.text}
                </p>
              )}
            </form>
          </div>

          <div className="wishes-card">
            <h3 className="card-title">
              <Heart size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>Những lời chúc gần đây</span>
            </h3>

            {wishes.length > 0 ? (
              <div className="wish-list" aria-live="polite">
                {wishes.map((wish, index) => (
                  <article
                    className="wish-item"
                    key={`${wish.name}-${wish.submittedAt}-${index}`}
                  >
                    <div className="wish-avatar" aria-hidden="true">
                      {getInitial(wish.name)}
                    </div>
                    <div>
                      <div className="wish-meta">
                        <span className="wish-name">{wish.name}</span>
                        {wish.submittedAt && (
                          <span className="wish-time">
                            {formatWishTime(wish.submittedAt, nowMs)}
                          </span>
                        )}
                      </div>
                      <p className="wish-text">{wish.message}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="wish-empty">
                {loaded
                  ? "Chưa có lời chúc nào được gửi. Hãy là người đầu tiên gửi lời chúc tốt đẹp đến Hùng Anh & Mỹ Xinh nhé!"
                  : "Đang tải lời chúc..."}
              </p>
            )}
          </div>
        </div>
      </div>
    </WishesSectionStyled>
  );
}

/* ==========================================================================
   09–10 — MỪNG CƯỚI + MODAL "HỘP QUÀ YÊU THƯƠNG"
   ========================================================================== */

const GiftSectionStyled = styled.section<{ $backgroundUrl?: string }>`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(68px, 8vw, 112px) clamp(20px, 5vw, 72px);
  color: #6b1a26;
  text-align: center;
  background: var(--wedding-section-bg);

  .gift-inner {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .gift-eyebrow {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    width: min(100%, 340px);
    margin: 0 0 10px;
    color: #8c2d3a;
    font:
      600 13px / 1.4 "Montserrat",
      sans-serif;
    letter-spacing: 0.22em;
    text-transform: uppercase;
  }

  .gift-eyebrow::before,
  .gift-eyebrow::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(140, 45, 58, 0.32);
  }

  h2 {
    margin: 0;
    color: #851626;
    font:
      500 clamp(40px, 5vw, 60px) / 1.12 "Cormorant Garamond",
      serif;
  }

  .gift-heart-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: min(100%, 220px);
    margin: 14px auto 18px;
    color: #851626;
  }

  .gift-heart-divider::before,
  .gift-heart-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.3);
  }

  .gift-lead {
    margin: 0 auto 36px;
    max-width: 520px;
    color: #6b232e;
    font:
      italic 500 clamp(19px, 2vw, 23px) / 1.52 "Cormorant Garamond",
      serif;
  }

  .gift-stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    margin-bottom: 36px;
    flex-wrap: wrap;
  }

  .gift-trigger {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: clamp(220px, 30vw, 290px);
    height: clamp(200px, 27vw, 255px);
    padding: 10px;
    border: 0;
    border-radius: 28px;
    background: radial-gradient(
      ellipse at center,
      rgba(255, 255, 255, 0.9) 0%,
      rgba(248, 224, 220, 0.38) 58%,
      transparent 75%
    );
    cursor: pointer;
    transition: transform 0.25s ease, filter 0.25s ease;

    &:hover {
      transform: translateY(-4px) scale(1.02);
      filter: drop-shadow(0 18px 28px rgba(133, 22, 38, 0.16));
    }

    &:active {
      transform: scale(0.98);
    }

    &:focus-visible {
      outline: 2px solid #851626;
      outline-offset: 6px;
    }
  }

  .gift-trigger img {
    display: block;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 14px 24px rgba(128, 30, 42, 0.14));
  }

  .gift-box-svg {
    width: 100%;
    height: 100%;
  }

  .gift-hint-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    pointer-events: none;
  }

  .gift-hint-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 11px 18px;
    border-radius: 999px;
    border: 1px solid rgba(158, 72, 84, 0.22);
    background: rgba(255, 252, 250, 0.94);
    box-shadow: 0 10px 26px rgba(133, 22, 38, 0.08);
    color: #7c1826;
    font:
      500 14px / 1.4 "Noto Sans",
      sans-serif;
    text-align: left;
  }

  .gift-hint-arrow {
    color: #851626;
    margin-left: 10px;
  }

  .gift-bottom-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: min(100%, 240px);
    color: rgba(133, 22, 38, 0.72);
  }

  .gift-bottom-divider::before,
  .gift-bottom-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.25);
  }

  @media (max-width: 640px) {
    padding: 58px 18px;

    .gift-stage {
      flex-direction: column;
      gap: 14px;
    }

    .gift-hint-wrap {
      align-items: center;
    }

    .gift-hint-arrow {
      display: none;
    }
  }
`;

const GiftModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(58, 34, 38, 0.62);
  backdrop-filter: blur(4px);
  overflow-y: auto;
`;

const GiftModalPanel = styled.div<{ $singleCard: boolean }>`
  position: relative;
  width: min(100%, ${({ $singleCard }) => ($singleCard ? "440px" : "700px")});
  margin: auto;
  padding: clamp(28px, 4vw, 38px) clamp(20px, 3.6vw, 34px) 28px;
  border-radius: 22px;
  background: #fff7f4;
  border: 1px solid rgba(158, 72, 84, 0.18);
  box-shadow: 0 28px 68px rgba(34, 12, 16, 0.32);
  color: #6b1a26;
  text-align: center;

  .modal-close {
    position: absolute;
    top: 16px;
    right: 16px;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #851626;
    transition: background 0.18s ease;
    &:hover {
      background: rgba(133, 22, 38, 0.08);
    }
    &:focus-visible {
      outline: 2px solid #851626;
      outline-offset: 2px;
    }
  }

  .modal-eyebrow {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    max-width: 280px;
    margin: 0 auto 8px;
    color: #8c2d3a;
    font:
      600 13px / 1.3 "Montserrat",
      sans-serif;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }

  .modal-eyebrow::before,
  .modal-eyebrow::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(140, 45, 58, 0.32);
  }

  h3 {
    margin: 0;
    color: #851626;
    font:
      600 clamp(30px, 4vw, 40px) / 1.15 "Cormorant Garamond",
      serif;
  }

  .modal-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    max-width: 220px;
    margin: 10px auto 12px;
    color: #851626;
  }

  .modal-divider::before,
  .modal-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.28);
  }

  .modal-sub {
    margin: 0 0 24px;
    color: #6b2e37;
    font:
      italic 500 16px / 1.5 "Cormorant Garamond",
      serif;
  }

  .qr-grid {
    display: grid;
    grid-template-columns: ${({ $singleCard }) =>
      $singleCard ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))"};
    gap: 18px;
  }

  .qr-card {
    padding: 20px 18px;
    border: 1px solid rgba(158, 72, 84, 0.16);
    border-radius: 16px;
    background: rgba(255, 250, 248, 0.94);
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .qr-person {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 14px;
    color: #851626;
    text-align: left;
  }

  .qr-role {
    display: block;
    color: #8c3d48;
    font-size: 13px;
    line-height: 1.2;
  }

  .qr-holder {
    display: block;
    color: #7c1826;
    font:
      600 22px / 1.15 "Cormorant Garamond",
      serif;
  }

  .qr-image-box {
    width: min(100%, 210px);
    aspect-ratio: 1 / 1;
    padding: 10px;
    border-radius: 10px;
    background: #ffffff;
    border: 1px solid rgba(158, 72, 84, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
  }

  .qr-image-box img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    /* Keep QR code uncropped and completely free of visual filters/effects */
    filter: none;
    border-radius: 0;
  }

  .qr-bank {
    margin: 0 0 4px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    color: #7c1826;
    font:
      600 14px / 1.3 "Montserrat",
      sans-serif;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .qr-account {
    margin: 0 0 12px;
    color: #4f2a30;
    font:
      500 16px / 1.3 "Montserrat",
      sans-serif;
    letter-spacing: 0.08em;
    word-break: break-all;
  }

  .copy-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 8px 18px;
    border: 1px solid rgba(133, 22, 38, 0.42);
    border-radius: 999px;
    background: #ffffff;
    color: #7c1826;
    font-size: 13px;
    font-weight: 500;
    transition: background 0.18s ease, color 0.18s ease;
    &:hover {
      background: #851626;
      color: #ffffff;
    }
    &:focus-visible {
      outline: 2px solid #851626;
      outline-offset: 2px;
    }
  }

  .qr-empty {
    padding: 28px 16px;
    border: 1px dashed rgba(158, 72, 84, 0.28);
    border-radius: 14px;
    color: #7c444c;
    font-size: 15px;
    line-height: 1.65;
  }

  .modal-footer-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    max-width: 220px;
    margin: 22px auto 0;
    color: rgba(133, 22, 38, 0.72);
  }

  .modal-footer-divider::before,
  .modal-footer-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.25);
  }

  @media (max-width: 640px) {
    .qr-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export function WeddingGiftSection({
  imageUrls,
  giftConfig,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
  giftConfig: WeddingGiftConfig;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedRole, setCopiedRole] = useState<"groom" | "bride" | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const closeModal = () => {
    setModalOpen(false);
    setCopiedRole(null);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!modalOpen) return;

    closeBtnRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setModalOpen(false);
        setCopiedRole(null);
        window.requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  const configuredEntries = useMemo(() => {
    const entries: {
      role: "groom" | "bride";
      roleTitle: string;
      holderName: string;
      bankName: string;
      accountNumber: string;
      qrUrl: string;
    }[] = [];

    const groomQr = imageUrls["qr-groom"];
    if (groomQr) {
      entries.push({
        role: "groom",
        roleTitle: "Chú rể",
        holderName: giftConfig.groom.holderName || "Lý Hùng Anh",
        bankName: giftConfig.groom.bankName.trim(),
        accountNumber: giftConfig.groom.accountNumber.trim(),
        qrUrl: groomQr,
      });
    }

    const brideQr = imageUrls["qr-bride"];
    if (brideQr) {
      entries.push({
        role: "bride",
        roleTitle: "Cô dâu",
        holderName: giftConfig.bride.holderName || "Thái Thị Mỹ Xinh",
        bankName: giftConfig.bride.bankName.trim(),
        accountNumber: giftConfig.bride.accountNumber.trim(),
        qrUrl: brideQr,
      });
    }

    return entries;
  }, [giftConfig, imageUrls]);

  async function copyAccount(role: "groom" | "bride", accountNumber: string) {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedRole(role);
      window.setTimeout(() => {
        setCopiedRole((current) => (current === role ? null : current));
      }, 2200);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = accountNumber;
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
      setCopiedRole(role);
      window.setTimeout(() => {
        setCopiedRole((current) => (current === role ? null : current));
      }, 2200);
    }
  }

  return (
    <GiftSectionStyled
      id="wedding-gift"
      aria-labelledby="wedding-gift-heading"
      $backgroundUrl={imageUrls["bg-gift"]}
    >
      <div className="gift-inner">
        <p className="gift-eyebrow">WEDDING GIFT</p>
        <h2 id="wedding-gift-heading">Mừng cưới</h2>
        <div className="gift-heart-divider" aria-hidden="true">
          <HeartSolidIcon size={12} />
        </div>
        <p className="gift-lead">
          Sự hiện diện và những lời chúc tốt đẹp của bạn
          <br />
          là món quà vô giá đối với chúng mình.
        </p>

        <div className="gift-stage">
          <button
            ref={triggerRef}
            type="button"
            className="gift-trigger"
            aria-haspopup="dialog"
            aria-expanded={modalOpen}
            aria-label="Nhấn vào hộp quà để gửi mừng cưới"
            onClick={() => setModalOpen(true)}
          >
            {imageUrls["gift-box"] ? (
              <img
                src={imageUrls["gift-box"]}
                alt="Hộp quà mừng cưới"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <DefaultGiftBoxArtwork />
            )}
          </button>

          <div className="gift-hint-wrap" aria-hidden="true">
            <div className="gift-hint-pill">
              <MousePointerClick size={20} strokeWidth={1.6} />
              <span>
                Nhấn vào hộp quà
                <br />
                để gửi mừng cưới
              </span>
            </div>
            <svg
              className="gift-hint-arrow"
              width="40"
              height="28"
              viewBox="0 0 40 28"
              fill="none"
            >
              <path
                d="M34 3C28 16 18 22 6 22"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M12 17L5 22L12 26"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="gift-bottom-divider" aria-hidden="true">
          <Heart size={15} strokeWidth={1.6} />
        </div>
      </div>

      {modalOpen && (
        <GiftModalBackdrop
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <GiftModalPanel
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-modal-title"
            $singleCard={configuredEntries.length <= 1}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="modal-close"
              aria-label="Đóng hộp quà mừng cưới"
              onClick={closeModal}
            >
              <X size={22} />
            </button>

            <p className="modal-eyebrow">WEDDING GIFT</p>
            <h3 id="gift-modal-title">Hộp Quà Yêu Thương</h3>
            <div className="modal-divider" aria-hidden="true">
              <HeartSolidIcon size={11} />
            </div>

            {configuredEntries.length > 0 ? (
              <>
                <p className="modal-sub">
                  Quét QR code để gửi mừng cưới trực tiếp tới chúng mình nhé!
                </p>

                <div className="qr-grid">
                  {configuredEntries.map((entry) => (
                    <div className="qr-card" key={entry.role}>
                      <div className="qr-person">
                        {entry.role === "groom" ? (
                          <GroomLineIcon />
                        ) : (
                          <BrideLineIcon />
                        )}
                        <div>
                          <span className="qr-role">{entry.roleTitle}</span>
                          <span className="qr-holder">{entry.holderName}</span>
                        </div>
                      </div>

                      <div className="qr-image-box">
                        <img
                          src={entry.qrUrl}
                          alt={`Mã QR mừng cưới ${entry.roleTitle} ${entry.holderName}`}
                        />
                      </div>

                      {entry.bankName && (
                        <p className="qr-bank">
                          <Landmark size={15} aria-hidden="true" />
                          <span>{entry.bankName}</span>
                        </p>
                      )}

                      {entry.accountNumber && (
                        <>
                          <p className="qr-account">{entry.accountNumber}</p>
                          <button
                            type="button"
                            className="copy-btn"
                            onClick={() =>
                              void copyAccount(entry.role, entry.accountNumber)
                            }
                          >
                            {copiedRole === entry.role ? (
                              <>
                                <Check size={15} aria-hidden="true" />
                                <span>Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy size={15} aria-hidden="true" />
                                <span>Sao chép số tài khoản</span>
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="qr-empty">
                Thông tin mừng cưới chưa được cập nhật.
              </p>
            )}

            <div className="modal-footer-divider" aria-hidden="true">
              <Heart size={15} strokeWidth={1.6} />
            </div>
          </GiftModalPanel>
        </GiftModalBackdrop>
      )}
    </GiftSectionStyled>
  );
}

/* ==========================================================================
   11 — THANK YOU
   ========================================================================== */

const ThankYouStyled = styled.section`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: var(--wedding-section-bg);
  min-height: clamp(500px, 68vh, 720px);
  display: flex;
  align-items: center;

  .thank-you-photo {
    position: absolute;
    inset: 0;
    z-index: 0;
  }

  .thank-you-photo img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 20% 24%;
  }

  .thank-you-photo::after {
    content: "";
    position: absolute;
    inset: 0;
    background: transparent;
  }

  .thank-you-layout {
    position: relative;
    z-index: 1;
    width: min(100%, 1240px);
    margin: 0 auto;
    padding: clamp(56px, 7vw, 96px) clamp(24px, 5vw, 72px);
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(300px, 520px);
    align-items: center;
  }

  .thank-you-copy {
    grid-column: 2;
    text-align: center;
    color: #7c1826;
    opacity: 0;
    transform: translateY(18px);
    transition:
      opacity 720ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  &[data-visible="true"] .thank-you-copy {
    opacity: 1;
    transform: translateY(0);
  }

  .thank-you-title-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .sparkle {
    color: #c89b7e;
    font-size: 18px;
  }

  h2 {
    margin: 0;
    color: #851626;
    font:
      400 clamp(54px, 6.2vw, 88px) / 1.05 "Great Vibes",
      cursive;
  }

  .thank-you-flourish {
    display: block;
    width: min(100%, 340px);
    height: auto;
    margin: -4px auto 22px;
    color: #851626;
  }

  .thank-you-message {
    margin: 0 auto;
    max-width: 440px;
    color: #6b1a26;
    font:
      500 clamp(18px, 1.8vw, 22px) / 1.6 "Cormorant Garamond",
      serif;
  }

  .thank-you-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    max-width: 220px;
    margin: 24px auto 18px;
    color: #851626;
  }

  .thank-you-divider::before,
  .thank-you-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(133, 22, 38, 0.36);
  }

  .thank-you-signature {
    margin: 0;
    color: #851626;
    font:
      400 clamp(32px, 3.6vw, 46px) / 1.2 "Great Vibes",
      cursive;
  }

  @media (max-width: 820px) {
    min-height: 0;
    display: flex;
    flex-direction: column;

    .thank-you-photo {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
    }

    .thank-you-photo img {
      object-position: center 16%;
    }

    .thank-you-photo::after {
      background: transparent;
    }

    .thank-you-layout {
      padding: 20px 22px 64px;
      display: block;
    }

    .thank-you-copy {
      grid-column: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .thank-you-copy {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
`;

export function ThankYouSection({
  imageUrls,
}: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const bgSrc = imageUrls["thank-you-bg"] || "/images/wedding-hero.webp";

  return (
    <ThankYouStyled
      ref={sectionRef}
      id="thank-you"
      aria-labelledby="thank-you-heading"
      data-visible={isVisible}
    >
      <div className="thank-you-photo">
        <img
          src={bgSrc}
          alt="Hùng Anh và Mỹ Xinh cảm ơn quan khách"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="thank-you-layout">
        <div className="thank-you-copy">
          <div className="thank-you-title-row">
            <span className="sparkle" aria-hidden="true">
              ✦
            </span>
            <h2 id="thank-you-heading">Thank You</h2>
            <span className="sparkle" aria-hidden="true">
              ✦
            </span>
          </div>

          <FlourishHeartSvg className="thank-you-flourish" />

          <p className="thank-you-message">
            Chúng mình xin chân thành cảm ơn
            <br />
            sự hiện diện, những lời chúc tốt đẹp
            <br />
            và tình cảm quý báu của bạn
            <br />
            đã dành cho ngày trọng đại của chúng mình.
          </p>

          <div className="thank-you-divider" aria-hidden="true">
            <HeartSolidIcon size={12} />
          </div>

          <p className="thank-you-signature">Hùng Anh &amp; Mỹ Xinh</p>
        </div>
      </div>
    </ThankYouStyled>
  );
}
