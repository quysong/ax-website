import { useEffect, useRef, useState } from "react";
import { CalendarDays, MapPin, Navigation } from "lucide-react";
import { styled } from "styled-components";
import { WEDDING_CEREMONY_CONFIG } from "./WeddingCeremony";
import { WEDDING_EVENT } from "./WeddingSections";
import type { ImageSlotId } from "./image-slots";

const WeddingDayStyled = styled.section`
  @font-face {
    font-family: "Event Script";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("/fonts/story/great-vibes-vietnamese-400-normal.woff2")
      format("woff2");
    unicode-range:
      U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1,
      U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329,
      U+1EA0-1EF9, U+20AB;
  }
  @font-face {
    font-family: "Event Script";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("/fonts/story/great-vibes-latin-400-normal.woff2") format("woff2");
    unicode-range:
      U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC,
      U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193,
      U+2212, U+2215, U+FEFF, U+FFFD;
  }
  --font-event-script: "Event Script";
  --font-event-display: "Cormorant Garamond";
  --font-event-body: "Tinos";
  --event-bg: #fff8f5;
  --event-primary: #981331;
  --event-primary-hover: #7d1029;
  --event-text: #492b25;
  --event-secondary: #65423a;
  --event-gold: #b98732;
  --event-line: #d5ae70;
  --event-divider: #d5ae70;
  --event-map-border: #cdbeb7;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  min-height: 0;
  height: auto;
  box-sizing: border-box;
  padding: 80px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-x: clip;
  background-color: var(--event-bg);
  color: var(--event-text);

  .day-inner {
    width: 88%;
    max-width: 1120px;
    margin-inline: auto;
    padding-block: 0;
  }
  h2,
  h3,
  p {
    margin: 0;
    padding: 0;
  }
  header {
    text-align: center;
  }
  .day-heading {
    margin: 0;
    padding: 0;
    overflow: visible;
    color: var(--event-primary);
    font:
      400 56px/1.3 var(--font-event-script),
      cursive;
    letter-spacing: 0;
    word-spacing: 0.02em;
  }
  .day-invitation {
    max-width: 1050px;
    margin: 12px auto 0;
    color: var(--event-text);
    font:
      italic 400 18px/1.6 var(--font-event-body),
      serif;
    letter-spacing: 0.02em;
  }
  .day-invitation-name {
    color: var(--event-primary);
    font: inherit;
    font-weight: 400;
    white-space: nowrap;
  }
  .day-flourish {
    width: min(300px, 80%);
    margin: 22px auto 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    color: var(--event-gold);
  }
  .day-flourish::before,
  .day-flourish::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--event-line);
    transform: scaleX(0);
    transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .day-flourish::before {
    transform-origin: right center;
  }
  .day-flourish::after {
    transform-origin: left center;
  }
  .day-flourish svg {
    display: block;
    width: 18px;
    height: 18px;
    flex: none;
    opacity: 0;
    transform: scale(0.75);
    stroke: var(--event-gold);
    stroke-width: 1.4;
    fill: none;
    transition:
      opacity 300ms ease,
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .day-layout {
    display: grid;
    grid-template-columns: minmax(0, 58fr) 1px minmax(0, 42fr);
    column-gap: 40px;
    align-items: stretch;
    margin-top: 48px;
  }
  .time-column,
  .location-column {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding-block: 14px;
    text-align: center;
  }
  .column-heading {
    min-height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    margin: 0;
    color: var(--event-text);
    font:
      600 18px/1.4 var(--font-event-display),
      serif;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .column-heading svg {
    width: 24px;
    height: 24px;
    color: var(--event-gold);
    stroke-width: 1.4;
    fill: none;
    flex: none;
  }
  .date-layout {
    width: 100%;
    max-width: 440px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 100px minmax(0, 1fr);
    align-items: center;
    column-gap: 16px;
    margin: 32px auto 0;
  }
  .date-side {
    justify-self: center;
    width: 100%;
    max-width: 145px;
    min-width: 0;
    padding-block: 10px;
    border-top: 1px solid var(--event-line);
    border-bottom: 1px solid var(--event-line);
    color: var(--event-text);
    font:
      400 16px/1.5 var(--font-event-body),
      serif;
    letter-spacing: 0.08em;
    text-align: center;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .date-core {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .date-number {
    color: var(--event-primary);
    font:
      400 80px/1 var(--font-event-display),
      serif;
    letter-spacing: -0.03em;
    font-variant-numeric: lining-nums;
    font-feature-settings: "lnum" 1;
  }
  .date-year {
    margin-top: 4px;
    color: var(--event-text);
    font:
      400 18px/1.4 var(--font-event-body),
      serif;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    font-variant-numeric: lining-nums;
    text-align: center;
  }
  .lunar-date {
    margin: 12px 0 0;
    color: var(--event-text);
    font:
      italic 400 17px/1.5 var(--font-event-body),
      serif;
    text-align: center;
  }
  .schedule {
    position: relative;
    width: 100%;
    max-width: 440px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
    text-align: center;
    margin: 32px auto 0;
  }
  .schedule::before {
    content: "";
    position: absolute;
    z-index: 0;
    top: 18px;
    left: 16%;
    right: 16%;
    border-top: 2.5px dotted var(--event-gold);
  }
  .schedule-item {
    position: relative;
    z-index: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .schedule-icon {
    width: 38px;
    height: 38px;
    fill: none;
    stroke: var(--event-gold);
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .schedule-time {
    margin-top: 12px;
    color: var(--event-primary);
    font:
      500 36px/1.2 var(--font-event-display),
      serif;
    letter-spacing: 0;
    font-variant-numeric: lining-nums;
    font-feature-settings: "lnum" 1;
  }
  .schedule-label {
    margin: 4px 0 0;
    color: var(--event-text);
    font:
      italic 400 18px/1.4 var(--font-event-body),
      serif;
  }
  .day-divider {
    width: 1px;
    min-height: 100%;
    background: var(--event-divider);
    transform: scaleY(0);
    transform-origin: top;
  }
  .location-column .column-heading {
    margin-bottom: 24px;
  }
  .venue-name {
    margin: 0;
    color: var(--event-primary);
    font:
      500 24px/1.4 var(--font-event-display),
      serif;
    letter-spacing: 0;
  }
  .venue-address {
    margin: 6px 0 0;
    color: var(--event-text);
    font:
      400 16px/1.6 var(--font-event-body),
      serif;
    font-style: normal;
  }
  .map-frame {
    position: relative;
    width: 100%;
    max-width: 580px;
    height: 190px;
    margin-top: 22px;
    border: 1px solid #e2d8d2;
    border-radius: 4px;
    overflow: hidden;
    background: #f7f1ed;
    opacity: 0;
    box-shadow: none;
  }
  .map-frame iframe {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
  }
  .directions-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: fit-content;
    min-width: 260px;
    min-height: 44px;
    margin-top: 24px;
    padding: 10px 24px;
    border: 0;
    border-radius: 6px;
    background: #a20f32;
    color: #fff;
    text-decoration: none;
    font:
      400 16px/1.4 var(--font-event-body),
      serif;
    transition:
      background-color 250ms ease,
      transform 250ms ease;
  }
  .directions-button svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
    stroke: currentColor;
    stroke-width: 1.4;
    flex: none;
  }
  .directions-button:hover {
    background: var(--event-primary-hover);
    transform: translateY(-2px);
  }
  .directions-button:active {
    transform: scale(0.98);
  }
  .directions-button:focus-visible {
    outline: 2px solid var(--event-primary);
    outline-offset: 4px;
  }
  &[data-entered="false"] .day-heading,
  &[data-entered="false"] .day-invitation,
  &[data-entered="false"] .day-flourish,
  &[data-entered="false"] .time-column,
  &[data-entered="false"] .day-divider,
  &[data-entered="false"] .location-column {
    opacity: 0;
  }
  &[data-entered="false"] .day-heading {
    transform: translateY(18px);
  }
  &[data-entered="false"] .day-invitation {
    transform: translateY(10px);
  }
  &[data-entered="false"] .map-frame,
  &[data-entered="false"] .directions-button {
    opacity: 0;
  }
  &[data-entered="true"] .day-heading {
    animation: event-rise 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  &[data-entered="true"] .day-invitation {
    animation: event-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) 250ms both;
  }
  &[data-entered="true"] .day-flourish {
    opacity: 1;
  }
  &[data-entered="true"] .day-flourish::before,
  &[data-entered="true"] .day-flourish::after {
    transform: scaleX(1);
  }
  &[data-entered="true"] .day-flourish svg {
    opacity: 1;
    transform: scale(1);
    transition-delay: 450ms;
  }
  &[data-entered="true"] .time-column {
    animation: event-from-left 850ms cubic-bezier(0.22, 1, 0.36, 1) 800ms both;
  }
  &[data-entered="true"] .location-column {
    animation: event-from-right 850ms cubic-bezier(0.22, 1, 0.36, 1) 800ms both;
  }
  &[data-entered="true"] .day-divider {
    animation: event-divider 900ms cubic-bezier(0.22, 1, 0.36, 1) 650ms both;
  }
  &[data-entered="true"] .date-core {
    animation: event-date 750ms cubic-bezier(0.22, 1, 0.36, 1) 1000ms both;
  }
  &[data-entered="true"] .date-side {
    animation: event-fade 500ms ease 1000ms both;
  }
  &[data-entered="true"] .schedule-item:first-child {
    animation: event-fade 500ms ease 1250ms both;
  }
  &[data-entered="true"] .schedule-item:last-child {
    animation: event-fade 500ms ease 1500ms both;
  }
  &[data-entered="true"] .map-frame {
    animation: event-rise 800ms cubic-bezier(0.22, 1, 0.36, 1) 1250ms both;
  }
  &[data-entered="true"] .directions-button {
    animation: event-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) 1750ms both;
  }
  @keyframes event-rise {
    from {
      opacity: 0;
      transform: translateY(18px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes event-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes event-from-left {
    from {
      opacity: 0;
      transform: translateX(-30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes event-from-right {
    from {
      opacity: 0;
      transform: translateX(30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes event-divider {
    from {
      transform: scaleY(0);
    }
    to {
      transform: scaleY(1);
    }
  }
  @keyframes event-divider-horizontal {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }
  @keyframes event-date {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  @media (max-width: 1100px) and (min-width: 768px) {
    .day-layout {
      grid-template-columns: minmax(0, 58fr) 1px minmax(0, 42fr);
      column-gap: 24px;
    }
    .date-layout {
      grid-template-columns: minmax(0, 1fr) 88px minmax(0, 1fr);
      column-gap: 10px;
    }
    .schedule {
      max-width: 400px;
    }
  }
  @media (max-width: 900px) {
    min-height: auto;
    padding: 48px 0;
    .day-inner {
      box-sizing: border-box;
      width: 100%;
      padding: 0 22px;
    }
    .day-heading {
      font-size: 42px;
      line-height: 1.3;
    }
    .day-invitation {
      max-width: 100%;
      margin-top: 12px;
      font-size: 16px;
      line-height: 1.6;
    }
    .day-flourish {
      margin: 22px auto 0;
      width: min(300px, 80%);
      gap: 18px;
    }
    .day-layout {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .time-column,
    .location-column {
      width: 100%;
    }
    .column-heading {
      min-height: 24px;
      margin-bottom: 0;
      gap: 12px;
      font-size: 17px;
      letter-spacing: 0.12em;
    }
    .column-heading svg {
      width: 24px;
      height: 24px;
    }
    .date-layout {
      max-width: 440px;
      grid-template-columns: minmax(0, 1fr) 76px minmax(0, 1fr);
      column-gap: 8px;
      margin-top: 24px;
    }
    .date-side {
      max-width: 145px;
      padding-block: 8px;
      font-size: 14px;
      letter-spacing: 0.04em;
    }
    .date-number {
      font-size: 68px;
      line-height: 1;
    }
    .date-year {
      font-size: 16px;
      margin-top: 4px;
    }
    .lunar-date {
      margin: 12px 0 0;
      font-size: 16px;
      line-height: 1.5;
    }
    .schedule {
      width: 100%;
      max-width: 440px;
      margin-top: 32px;
    }
    .schedule::before {
      top: 18px;
      left: 16%;
      right: 16%;
    }
    .schedule-icon {
      width: 38px;
      height: 38px;
    }
    .schedule-time {
      margin-top: 12px;
      font-size: 32px;
      line-height: 1.2;
    }
    .schedule-label {
      font-size: 16px;
      line-height: 1.4;
    }
    .day-divider {
      width: min(100%, 560px);
      min-height: 0;
      height: 1px;
      transform: scaleX(0);
      transform-origin: left center;
    }
    &[data-entered="true"] .day-divider {
      animation: event-divider-horizontal 900ms cubic-bezier(0.22, 1, 0.36, 1)
        650ms both;
    }
    .location-column .column-heading {
      margin-bottom: 24px;
    }
    .venue-name {
      font-size: 22px;
    }
    .venue-address {
      margin: 6px 0 0;
      font-size: 16px;
    }
    .map-frame {
      width: 100%;
      max-width: 580px;
      height: 180px;
      margin-top: 22px;
    }
    .directions-button {
      width: fit-content;
      max-width: 100%;
      min-width: 260px;
      min-height: 44px;
      height: auto;
      margin-top: 24px;
      padding: 10px 24px;
      border-radius: 6px;
      gap: 12px;
      font-size: 16px;
    }
    .directions-button svg {
      width: 18px;
      height: 18px;
      stroke-width: 1.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    &[data-entered="false"] .day-heading,
    &[data-entered="false"] .day-invitation,
    &[data-entered="false"] .day-flourish,
    &[data-entered="false"] .time-column,
    &[data-entered="false"] .day-divider,
    &[data-entered="false"] .location-column,
    &[data-entered="false"] .map-frame,
    &[data-entered="false"] .directions-button {
      opacity: 1;
      transform: none;
    }
    .day-flourish::before,
    .day-flourish::after {
      transform: scaleX(1);
    }
    .day-flourish svg {
      opacity: 1;
      transform: none;
    }
    .day-divider {
      transform: none;
    }
  }
`;

export default function WeddingDaySection(_props: {
  imageUrls: Partial<Record<ImageSlotId, string>>;
}) {
  const section = useRef<HTMLElement | null>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const node = section.current;
    if (!node) return;
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const eventDate = new Date(WEDDING_EVENT.isoDateTime);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).formatToParts(eventDate);
  const datePart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const weekday = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "long"
  })
    .format(eventDate)
    .toLocaleUpperCase("vi-VN");
  const shortName = (name: string) =>
    name.trim().split(/\s+/).slice(-2).join(" ");
  const groomName = shortName(WEDDING_CEREMONY_CONFIG.groom.fullName);
  const brideName = shortName(WEDDING_CEREMONY_CONFIG.bride.fullName);
  const address = WEDDING_EVENT.venueAddress
    .replace(/^(\d+\s+[^,]+),\s*phường\s*/i, "$1, ")
    .replace(/,\s*Hồ Chí Minh$/i, ", TP.HCM");
  const destination =
    WEDDING_EVENT.venueName + ", " + WEDDING_EVENT.venueAddress;
  const embedUrl =
    "https://maps.google.com/maps?q=" +
    encodeURIComponent(destination) +
    "&output=embed";
  const directionsUrl =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(destination);
  return (
    <WeddingDayStyled
      id="details"
      ref={section}
      aria-labelledby="wedding-day-heading"
      data-entered={entered ? "true" : "false"}
    >
      <div className="day-inner">
        <header>
          <h2 className="day-heading" id="wedding-day-heading">
            Ngày chung đôi
          </h2>
          <p className="day-invitation">
            Thân mời quý quan khách và bạn bè đến chung vui cùng chúng mình!
          </p>
          <div className="day-flourish" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M16 27S4 19.5 4 11.2C4 6.7 7 4 10.5 4c2.4 0 4.3 1.5 5.5 3.5C17.2 5.5 19.1 4 21.5 4 25 4 28 6.7 28 11.2 28 19.5 16 27 16 27Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </header>
        <div className="day-layout">
          <section className="time-column" aria-labelledby="event-time-heading">
            <h3 className="column-heading" id="event-time-heading">
              <CalendarDays aria-hidden="true" />
              <span>Thời gian</span>
            </h3>
            <div
              className="date-layout"
              aria-label={
                weekday +
                ", " +
                datePart("day") +
                " tháng " +
                datePart("month") +
                " năm " +
                datePart("year")
              }
            >
              <div className="date-side">{weekday}</div>
              <div className="date-core">
                <time
                  className="date-number"
                  dateTime={WEDDING_EVENT.isoDateTime}
                >
                  {datePart("day")}
                </time>
                <span className="date-year">{datePart("year")}</span>
              </div>
              <div className="date-side">Tháng {datePart("month")}</div>
            </div>
            <p className="lunar-date">Nhằm ngày 07 tháng 02 năm Đinh Mùi</p>
            <div
              className="schedule"
              aria-label="Thời gian đón khách và khai tiệc"
            >
              <div className="schedule-item">
                <svg
                  className="schedule-icon"
                  viewBox="0 0 66 66"
                  aria-hidden="true"
                >
                  <path d="M8 25 33 7l25 18v31H8V25ZM8 25h50M33 25l13-9M33 25 20 16" />
                  <path d="M33 43S22 36 22 30.5c0-3 2-5 5-5 2.7 0 4.4 1.7 6 3.5 1.6-1.8 3.3-3.5 6-3.5 3 0 5 2 5 5C44 36 33 43 33 43Z" />
                </svg>
                <time className="schedule-time" dateTime="17:30">
                  17:30
                </time>
                <span className="schedule-label">Đón khách</span>
              </div>
              <div className="schedule-item">
                <svg
                  className="schedule-icon"
                  viewBox="0 0 66 66"
                  aria-hidden="true"
                >
                  <path d="m14 11 16 5-8 23c-2.2 6.4-13 5.1-14-1.7L14 11Zm38 0-16 5 8 23c2.2 6.4 13 5.1 14-1.7L52 11ZM14 24l15 4m23-4-15 4M20 43l-7 13m32-13 7 13M8 58l10 2m30 0 10-2M28 8l5-4m4 4-5-4M32 4V1" />
                </svg>
                <time className="schedule-time" dateTime="18:30">
                  18:30
                </time>
                <span className="schedule-label">Khai tiệc</span>
              </div>
            </div>
          </section>
          <div className="day-divider" aria-hidden="true" />
          <section
            className="location-column"
            aria-labelledby="event-location-heading"
          >
            <h3 className="column-heading" id="event-location-heading">
              <MapPin aria-hidden="true" />
              <span>Địa điểm</span>
            </h3>
            <h4 className="venue-name">{WEDDING_EVENT.venueName}</h4>
            <address className="venue-address">{address}</address>
            <div className="map-frame">
              <iframe
                src={embedUrl}
                title={"Bản đồ " + WEDDING_EVENT.venueName}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              className="directions-button"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation aria-hidden="true" />
              <span>Chỉ đường bằng Google Maps</span>
            </a>
          </section>
        </div>
      </div>
    </WeddingDayStyled>
  );
}
