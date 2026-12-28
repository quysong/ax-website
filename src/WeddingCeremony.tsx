import { useEffect, useRef, useState } from "react";
import { styled } from "styled-components";

export type CouplePerson = {
  roleLabel: string;
  fullName: string;
  bioLines: readonly string[];
  defaultPortrait: string;
  objectPosition: string;
};

export type WeddingCeremonyConfig = {
  groom: CouplePerson;
  bride: CouplePerson;
};

export const WEDDING_CEREMONY_CONFIG: WeddingCeremonyConfig = {
  groom: {
    roleLabel: "GROOM",
    fullName: "Lý Hùng Anh",
    bioLines: [
      "Anh là chàng trai điềm đạm,",
      "luôn quan tâm, lắng nghe và bao dung,",
      "là chỗ dựa vững vàng của em."
    ],
    defaultPortrait: "/images/ceremony-groom.png",
    objectPosition: "center 20%"
  },
  bride: {
    roleLabel: "BRIDE",
    fullName: "Thái Thị Mỹ Xinh",
    bioLines: [
      "Em là cô gái yêu những điều",
      "bình dị, thích nấu ăn, chụp ảnh",
      "và lưu giữ những khoảnh khắc đẹp",
      "trong cuộc sống."
    ],
    defaultPortrait: "/images/ceremony-bride.png",
    objectPosition: "center 18%"
  }
};

type SequencePhase = "idle" | "groom" | "bride" | "drawing-heart" | "completed";

const CoupleSection = styled.section`
  position: relative;
  isolation: isolate;
  overflow: visible;
  padding: clamp(14px, 2.5vh, 28px) clamp(20px, 4vw, 64px);
  color: #5b2229;
  background: var(--wedding-section-bg);

  .couple-background { display: none; }
  .couple-inner {
    position: relative;
    width: 100%;
    max-width: 1320px;
    min-height: calc(100svh - clamp(28px, 5vh, 56px));
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, .96fr) minmax(0, 1.12fr) minmax(0, .96fr);
    grid-template-rows: 1fr 1fr;
    grid-template-areas: "groom-photo groom-text ." ". bride-text bride-photo";
    column-gap: clamp(18px, 3vw, 48px);
    align-items: center;
  }
  .portrait-card {
    position: relative;
    z-index: 1;
    margin: 0;
    justify-self: center;
    width: min(100%, clamp(205px, 31svh, 365px));
  }
  .groom-photo { grid-area: groom-photo; align-self: center; transform: rotate(-5.5deg); --entry-x: -180px; }
  .bride-photo { grid-area: bride-photo; align-self: center; transform: rotate(5.5deg); --entry-x: 180px; }
  .portrait-frame {
    position: relative;
    background: #fffdf8;
    padding: 12px 12px 34px;
    box-shadow: 0 18px 30px rgba(92, 47, 39, .14), 0 3px 8px rgba(92, 47, 39, .08);
  }
  .portrait-frame::before {
    content: "";
    position: absolute;
    z-index: 2;
    top: -13px;
    left: 50%;
    width: 92px;
    height: 27px;
    transform: translateX(-50%) rotate(-3deg);
    background: linear-gradient(180deg, rgba(239, 222, 190, .88), rgba(228, 207, 170, .74));
    clip-path: polygon(2% 9%, 98% 0, 96% 89%, 4% 100%);
  }
  .portrait-frame.has-custom-tape::before { display: none; }
  .portrait-frame > img.photo { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; }
  .tape-image { position: absolute; z-index: 3; width: 26%; height: auto; top: -15px; left: 50%; transform: translateX(-50%) rotate(-3deg); pointer-events: none; }
  .bio-block { position: relative; z-index: 1; display: flex; flex-direction: column; min-width: 0; }
  .groom-text { grid-area: groom-text; align-self: center; align-items: flex-start; text-align: left; padding: 0; }
  .bride-text { grid-area: bride-text; align-self: center; align-items: center; text-align: center; padding: 0; }
  .bio-heading-wrap { min-width: 0; }
  .bride-text .bio-heading-wrap { align-self: flex-end; text-align: right; }
  .role-label {
    display: inline-block;
    position: relative;
    margin: 0 0 clamp(4px, .7vh, 8px);
    padding: 0 13px 2px;
    color: #8c2c38;
    font: 600 clamp(21px, 2.4vw, 28px)/1.12 "Caveat", cursive;
    letter-spacing: .01em;
    text-transform: none;
    transform: rotate(-2deg);
    background: #f6ead7;
    clip-path: polygon(3% 7%, 97% 0, 100% 90%, 0 100%);
  }
  .person-name { margin: 0; color: #7c1826; font: 500 clamp(31px, 3vw, 45px)/1.08 "Cormorant Garamond", serif; letter-spacing: -.015em; }
  .heart-divider { display: flex; align-items: center; justify-content: center; gap: 10px; width: min(100%, 220px); margin: clamp(7px, 1.15vh, 12px) 0 clamp(8px, 1.3vh, 14px); color: #7c1826; }
  .heart-divider::before, .heart-divider::after { content: ""; flex: 1; height: 1px; background: rgba(124, 24, 38, .32); }
  .heart-divider svg { width: 10px; height: 10px; fill: currentColor; flex: none; }
  .bio-copy { margin: 0; max-width: 100%; color: #5b2229; font: 500 clamp(16px, 1.45vw, 20px)/1.5 "Cormorant Garamond", serif; }
  .bio-copy span { display: block; width: fit-content; max-width: 100%; }
  .person-name, .role-label { width: fit-content; max-width: 100%; }
  .heart-journey { position: absolute; z-index: 0; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; opacity: 0; visibility: hidden; }
  .heart-journey path { fill: none; stroke: #801D32; stroke-width: 2px; stroke-linecap: round; stroke-linejoin: round; transition: stroke-dashoffset 1.65s cubic-bezier(.22, 1, .36, 1); }
  &[data-phase="idle"] :is(.portrait-card, .bio-block) { opacity: 0; visibility: hidden; }
  &[data-phase="idle"] :is(.groom-photo, .bride-photo) { translate: var(--entry-x) 0; }
  &[data-phase="groom"] :is(.bride-photo, .bride-text) { opacity: 0; visibility: hidden; }
  &[data-phase="groom"] .groom-photo,
  &[data-phase="bride"] .bride-photo { animation: portraitIn 1.1s cubic-bezier(.22, 1, .36, 1) both; }
  &[data-phase="groom"] .groom-text,
  &[data-phase="bride"] .bride-text { animation: textIn 300ms ease both; }
  &[data-phase="drawing-heart"], &[data-phase="completed"] { .heart-journey { opacity: 1; visibility: visible; } }
  @keyframes portraitIn { from { opacity: 0; translate: var(--entry-x) 0; } to { opacity: 1; translate: 0 0; } }
  @keyframes textIn { from { opacity: 0; } to { opacity: 1; } }

  @media (max-width: 980px) and (min-width: 701px) {
    .couple-inner { grid-template-columns: minmax(0, .9fr) minmax(0, 1.2fr) minmax(0, .9fr); column-gap: 18px; }
    .portrait-card { width: min(100%, 29svh); }
    .person-name { font-size: clamp(29px, 3.6vw, 38px); }
  }
  @media (max-width: 700px) {
    padding: 44px 20px 54px;
    .couple-inner { min-height: 0; max-width: 480px; display: flex; flex-direction: column; gap: 0; }
    .heart-journey { position: absolute; inset: 0; width: 100%; height: 100%; }
    .portrait-card { width: min(66vw, 270px); }
    .groom-photo { align-self: flex-start; margin: 0 0 0 6%; transform: rotate(-4deg); }
    .groom-text { order: 2; align-self: stretch; align-items: center; text-align: center; padding: 20px 0 8px; }
    .bride-photo { order: 4; align-self: flex-end; margin: 22px 6% 0 0; transform: rotate(4deg); }
    .bride-text { order: 5; align-self: stretch; align-items: center; text-align: center; padding: 18px 0 0; }
    .bio-heading-wrap, .bride-text .bio-heading-wrap { align-self: center; text-align: center; }
    .person-name { font-size: clamp(30px, 8vw, 36px); line-height: 1.12; }
    .bio-copy { font-size: 17px; line-height: 1.5; }
    .tape-image { width: 26%; top: -15px; }
  }
  @media (prefers-reduced-motion: reduce), (scripting: none) {
    .portrait-card, .bio-block { opacity: 1 !important; visibility: visible !important; animation: none !important; translate: none !important; }
    .heart-journey { opacity: 1 !important; visibility: visible !important; }
    .heart-journey path { transition: none !important; stroke-dashoffset: 0 !important; }
  }
`;

function HeartDot() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>;
}

export type WeddingCeremonyProps = {
  active: boolean;
  config?: WeddingCeremonyConfig;
  groomImageUrl?: string;
  brideImageUrl?: string;
  backgroundUrl?: string;
  mobileBackgroundUrl?: string;
  tapeUrl?: string;
  quillUrl?: string;
};

export default function WeddingCeremony({
  active,
  config = WEDDING_CEREMONY_CONFIG,
  groomImageUrl,
  brideImageUrl,
  tapeUrl
}: WeddingCeremonyProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const startedRef = useRef(false);
  const [phase, setPhase] = useState<SequencePhase>("idle");
  const groomSrc = groomImageUrl || config.groom.defaultPortrait;
  const brideSrc = brideImageUrl || config.bride.defaultPortrait;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !active || startedRef.current) return;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>(resolve => {
      timers.push(window.setTimeout(resolve, ms));
    });
    const makeHeartPath = () => {
      const inner = section.querySelector<HTMLElement>(".couple-inner");
      const groom = section.querySelector<HTMLElement>(".groom-photo");
      const bride = section.querySelector<HTMLElement>(".bride-photo");
      const svg = section.querySelector<SVGSVGElement>(".heart-journey");
      const path = svg?.querySelector<SVGPathElement>("path");
      if (!inner || !groom || !bride || !svg || !path) return null;
      const box = inner.getBoundingClientRect();
      const groomBox = groom.getBoundingClientRect();
      const brideBox = bride.getBoundingClientRect();
      const sx = groomBox.left + groomBox.width * .54 - box.left;
      const sy = groomBox.bottom - box.top - 2;
      const ex = brideBox.left + brideBox.width * .46 - box.left;
      const ey = brideBox.top - box.top + 2;
      const cx = box.width * .5;
      const cy = Math.max(sy + 28, Math.min(ey - 28, (sy + ey) * .5));
      const hw = Math.max(20, Math.min(52, box.width * .055));
      const hh = Math.max(18, Math.min(48, Math.max(ey - sy, 44) * .12));
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      path.setAttribute("d", [
        `M ${sx} ${sy}`,
        `C ${sx + 28} ${sy + 24}, ${cx - hw * 2} ${cy + hh}, ${cx - hw} ${cy}`,
        `C ${cx - hw * 1.45} ${cy - hh * 1.25}, ${cx - hw * .25} ${cy - hh * 1.3}, ${cx} ${cy - hh * .38}`,
        `C ${cx + hw * .3} ${cy - hh * 1.3}, ${cx + hw * 1.45} ${cy - hh * 1.15}, ${cx + hw} ${cy}`,
        `C ${cx + hw * .85} ${cy + hh * .75}, ${cx + hw * .28} ${cy + hh * 1.1}, ${cx} ${cy + hh * 1.4}`,
        `C ${cx + hw * 1.6} ${cy + hh * 2}, ${ex - 30} ${ey - 24}, ${ex} ${ey}`
      ].join(" "));
      const length = path.getTotalLength();
      path.style.transition = "none";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      return path;
    };
    const showImmediately = () => {
      startedRef.current = true;
      const path = makeHeartPath();
      if (path) path.style.strokeDashoffset = "0";
      setPhase("completed");
    };
    const run = async () => {
      startedRef.current = true;
      setPhase("groom");
      await wait(1100);
      if (cancelled) return;
      await wait(250);
      if (cancelled) return;
      setPhase("bride");
      await wait(1100);
      if (cancelled) return;
      const path = makeHeartPath();
      if (!path) { setPhase("completed"); return; }
      setPhase("drawing-heart");
      requestAnimationFrame(() => {
        if (!cancelled) path.style.strokeDashoffset = "0";
      });
      await wait(1650);
      if (!cancelled) setPhase("completed");
    };
    const begin = () => {
      if (startedRef.current || cancelled) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
        showImmediately();
        return;
      }
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        void run();
      }, { threshold: 0.12 });
      observer.observe(section);
    };
    begin();
    return () => {
      cancelled = true;
      observer?.disconnect();
      timers.forEach(timer => window.clearTimeout(timer));
    };
  }, [active]);

  return (
    <CoupleSection ref={sectionRef} id="couple" aria-label="Giới thiệu chú rể và cô dâu" data-phase={phase}>
      <div className="couple-inner">
        <svg className="heart-journey" preserveAspectRatio="none" aria-hidden="true"><path /></svg>
        <figure className="portrait-card groom-photo">
          <div className={`portrait-frame${tapeUrl ? " has-custom-tape" : ""}`}>
            <img className="photo" src={groomSrc} alt={`Chân dung chú rể ${config.groom.fullName}`} loading="lazy" decoding="async" style={{ objectPosition: config.groom.objectPosition }} />
            {tapeUrl && <img className="tape-image" src={tapeUrl} alt="" onError={event => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.classList.remove("has-custom-tape"); }} />}
          </div>
        </figure>
        <div className="bio-block groom-text">
          <p className="role-label">Groom</p>
          <h2 className="person-name">{config.groom.fullName}</h2>
          <div className="heart-divider" aria-hidden="true"><HeartDot /></div>
          <p className="bio-copy">{config.groom.bioLines.map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}</p>
        </div>
        <figure className="portrait-card bride-photo">
          <div className={`portrait-frame${tapeUrl ? " has-custom-tape" : ""}`}>
            <img className="photo" src={brideSrc} alt={`Chân dung cô dâu ${config.bride.fullName}`} loading="lazy" decoding="async" style={{ objectPosition: config.bride.objectPosition }} />
            {tapeUrl && <img className="tape-image" src={tapeUrl} alt="" onError={event => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.classList.remove("has-custom-tape"); }} />}
          </div>
        </figure>
        <div className="bio-block bride-text">
          <div className="bio-heading-wrap">
            <p className="role-label">Bride</p>
            <h2 className="person-name">{config.bride.fullName}</h2>
          </div>
          <div className="heart-divider" aria-hidden="true"><HeartDot /></div>
          <p className="bio-copy">{config.bride.bioLines.map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}</p>
        </div>
      </div>
    </CoupleSection>
  );
}
