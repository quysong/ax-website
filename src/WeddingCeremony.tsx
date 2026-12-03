import { memo, useEffect, useId, useRef, useState } from "react";
import { styled } from "styled-components";

type CeremonyPerson = {
  familyName: string;
  father: string;
  mother: string;
  address: string;
  name: string;
  fullName: string;
  role: string;
  portrait: string;
  objectPosition: string;
};

export type WeddingCeremonyConfig = {
  groom: CeremonyPerson;
  bride: CeremonyPerson;
};

export const WEDDING_CEREMONY_CONFIG: WeddingCeremonyConfig = {
  groom: {
    familyName: "Nhà Trai",
    father: "Lý Văn Hai",
    mother: "Nguyễn Thị Hương",
    address: "Bùi Minh Trực, quận 8, TP.HCM",
    name: "Lý Hùng Anh",
    fullName: "Lý Hùng Anh",
    role: "Út Nam",
    portrait: "/images/ceremony-groom.png",
    objectPosition: "center"
  },
  bride: {
    familyName: "Nhà Gái",
    father: "Thái Văn Bến",
    mother: "Nguyễn Thị Nước",
    address: "Công Tạo, xã Tân Hồng, Tỉnh Đồng Tháp",
    name: "Thái Thị Mỹ Xinh",
    fullName: "Thái Thị Mỹ Xinh",
    role: "Trưởng Nữ",
    portrait: "/images/ceremony-bride.png",
    objectPosition: "center"
  }
};

const CeremonySection = styled.section`
  --center-gap: clamp(120px, 14vw, 180px);

  width: 100%;
  padding: 32px 64px 44px;
  box-sizing: border-box;
  background: #faf7f4;
  color: #49332c;

  .ceremony-inner {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
  }

  .section-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0;
  }

  .heading-accent {
    width: 3px;
    height: 28px;
    flex: 0 0 3px;
    background: #801b29;
  }

  .section-heading-text {
    margin: 0;
    color: #801b29;
    font:
      500 clamp(18px, 1.35vw, 20px) / 1.2 "Cormorant Garamond",
      serif;
    letter-spacing: 3px;
  }

  .family-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--center-gap);
    max-width: 960px;
    margin-top: 30px;
    margin-inline: auto;
  }

  .family-info {
    min-width: 0;
    text-align: center;
  }

  .family-heading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    margin: 0;
    color: #801b29;
    font:
      italic 500 clamp(24px, 1.9vw, 30px) / 1.2 "Cormorant Garamond",
      serif;
    letter-spacing: 0.5px;
  }

  .family-heading::before,
  .family-heading::after {
    width: clamp(50px, 5vw, 70px);
    height: 1px;
    flex: 0 0 clamp(50px, 5vw, 70px);
    background: rgba(128, 27, 41, 0.24);
    content: "";
  }

  .family-heading span {
    box-sizing: border-box;
    min-width: 160px;
    padding: 8px 32px;
    border: 1px solid rgba(128, 27, 41, 0.15);
    border-radius: 50px;
    background: #f3e9e4;
    white-space: nowrap;
  }

  .parents {
    margin: 18px 0 0;
    color: #49332c;
    font:
      500 clamp(22px, 2vw, 34px) / 1.4 "Cormorant Garamond",
      serif;
    text-align: center;
  }

  .parents p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .address {
    margin: 12px 0 0;
    color: #79665d;
    font:
      400 clamp(18px, 1.35vw, 20px) / 1.35 "Cormorant Garamond",
      serif;
    letter-spacing: 1px;
    overflow-wrap: anywhere;
    text-align: center;
  }

  .portrait-grid,
  .names-grid {
    display: grid;
    grid-template-columns:
      minmax(0, 1fr) var(--center-gap)
      minmax(0, 1fr);
    max-width: 960px;
    margin-inline: auto;
  }

  .portrait-grid {
    align-items: center;
    margin-top: 26px;
  }

  .portrait-slot {
    display: flex;
    justify-content: center;
    min-width: 0;
    margin: 0;
  }

  .portrait-frame {
    width: clamp(220px, 18vw, 300px);
    max-width: 100%;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(65, 40, 30, 0.13);
  }

  .portrait {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    object-fit: cover;
  }

  .heart-text {
    display: block;
    width: clamp(180px, 16vw, 200px);
    height: auto;
    justify-self: center;
    overflow: visible;
  }

  .names-grid {
    align-items: start;
    margin-top: 30px;
    text-align: center;
  }

  .person-name-block {
    min-width: 0;
  }

  .person-name {
    margin: 0;
    position: relative;
    left: 50%;
    width: max-content;
    transform: translateX(-50%);
    color: #851d32;
    font:
      400 48px / 1.4 "Pinyon Script",
      cursive;
    letter-spacing: normal;
    white-space: nowrap;
  }

  .person-role {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 8px 0 0;
    color: #79665d;
    font:
      italic 400 clamp(22px, 1.8vw, 24px) / 1.3 "Cormorant Garamond",
      serif;
  }

  .person-role::before,
  .person-role::after {
    width: 28px;
    height: 0.75px;
    flex: 0 0 28px;
    background: rgba(128, 27, 41, 0.2);
    content: "";
  }

  &[data-visible="true"] .family-info {
    animation: familyInfoReveal 800ms ease-out both;
  }

  &[data-visible="true"] .portrait-frame {
    animation: portraitReveal 800ms 120ms ease-out both;
  }

  &[data-visible="true"] .heart-text {
    animation: heartReveal 800ms 220ms ease-out both;
  }

  &[data-visible="true"] .person-name-block {
    animation: nameReveal 800ms 340ms ease-out both;
  }

  @keyframes familyInfoReveal {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  @keyframes portraitReveal {
    from {
      opacity: 0;
      transform: translateY(16px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes heartReveal {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  @keyframes nameReveal {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 700px) {
    --center-gap: clamp(55px, 16vw, 70px);

    padding: 32px 16px 44px;

    .family-grid {
      column-gap: 16px;
      margin-top: 24px;
    }

    .family-heading {
      gap: 2px;
      font-size: clamp(20px, 5.5vw, 22px);
    }

    .family-heading::before,
    .family-heading::after {
      width: 2px;
      min-width: 2px;
      flex-basis: 2px;
    }

    .family-heading span {
      min-width: min(160px, calc(100% - 8px));
      padding: 6px 4px;
    }

    .parents {
      font-size: clamp(16px, 4.2vw, 19px);
    }

    .address {
      font-size: clamp(13px, 3.8vw, 15px);
      letter-spacing: 0.5px;
    }

    .portrait-grid {
      margin-top: 24px;
    }

    .portrait-frame {
      width: 100%;
      border-radius: 8px;
    }

    .heart-text {
      width: clamp(55px, 16vw, 70px);
    }

    .names-grid {
      margin-top: 24px;
    }

    .person-name {
      font-size: clamp(20px, 6.2vw, 40px);
      line-height: 1.4;
    }

    .person-role {
      gap: 6px;
      margin-top: 8px;
      font-size: clamp(19px, 5.5vw, 22px);
    }

    .person-role::before,
    .person-role::after {
      width: 10px;
      flex-basis: 10px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-visible="true"] .family-info,
    &[data-visible="true"] .portrait-frame,
    &[data-visible="true"] .heart-text,
    &[data-visible="true"] .person-name-block {
      animation: none;
      opacity: 1;
      transform: none;
    }
  }
`;

type WeddingCeremonyProps = {
  config?: WeddingCeremonyConfig;
};

const HEART_PHRASE = "Ngày mình thành chúng mình";
const HEART_SEPARATOR = " ";
const HEART_MIN_SPACING_CORRECTION = 2;
const HEART_LOOP_SEGMENTS =
  "C246 28 342 20 372 91 C412 182 307 246 210 310 C113 246 8 182 48 91 C78 20 174 28 210 94 Z";
const HEART_PATH_DATA = `M210 94 ${HEART_LOOP_SEGMENTS} ${HEART_LOOP_SEGMENTS}`;
const HEART_FONT = 'normal 500 22px "Cormorant Garamond"';

const repeatHeartPhrase = (repetitions: number) =>
  `${Array(repetitions).fill(HEART_PHRASE).join(HEART_SEPARATOR)}${HEART_SEPARATOR}`;

type HeartTextMetrics = {
  loopLength: number;
  repetitions: number;
  textWidth: number;
};

const AnimatedHeartText = memo(function AnimatedHeartText() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const measurementRef = useRef<SVGTextElement | null>(null);
  const heartPathId = useId();
  const [metrics, setMetrics] = useState<HeartTextMetrics | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const measurement = measurementRef.current;
    if (!svg || !path || !measurement) return;

    let disposed = false;
    let fontReady = false;

    const measure = () => {
      if (disposed || !fontReady) return;

      const loopLength = path.getTotalLength() / 2;
      if (!Number.isFinite(loopLength) || loopLength <= 0) {
        console.error("Could not measure the Wedding Ceremony heart path.");
        return;
      }

      measurement.textContent = HEART_PHRASE;
      const phraseWidth = measurement.getComputedTextLength();
      measurement.textContent = `${HEART_PHRASE}${HEART_SEPARATOR}${HEART_PHRASE}`;
      const pairWidth = measurement.getComputedTextLength();
      const phraseWithSeparatorWidth = pairWidth - phraseWidth;

      if (
        !Number.isFinite(phraseWithSeparatorWidth) ||
        phraseWithSeparatorWidth <= 0
      ) {
        console.error("Could not measure the Wedding Ceremony heart text.");
        return;
      }

      let repetitions = Math.max(
        1,
        Math.round(loopLength / phraseWithSeparatorWidth)
      );
      let repeatedText = repeatHeartPhrase(repetitions);
      measurement.textContent = repeatedText;
      let textWidth = measurement.getComputedTextLength();
      let spacingCorrection =
        (loopLength - textWidth) /
        Math.max(1, measurement.getNumberOfChars() - 1);

      while (
        repetitions > 1 &&
        spacingCorrection < HEART_MIN_SPACING_CORRECTION
      ) {
        repetitions -= 1;
        repeatedText = repeatHeartPhrase(repetitions);
        measurement.textContent = repeatedText;
        textWidth = measurement.getComputedTextLength();
        spacingCorrection =
          (loopLength - textWidth) /
          Math.max(1, measurement.getNumberOfChars() - 1);
      }

      if (
        !Number.isFinite(textWidth) ||
        textWidth <= 0 ||
        !Number.isFinite(spacingCorrection) ||
        spacingCorrection < HEART_MIN_SPACING_CORRECTION
      ) {
        console.error(
          "Wedding Ceremony heart text does not fit its measured path with sufficient spacing."
        );
        return;
      }

      setMetrics((current) => {
        if (
          current &&
          current.repetitions === repetitions &&
          Math.abs(current.loopLength - loopLength) < 0.01 &&
          Math.abs(current.textWidth - textWidth) < 0.01
        ) {
          return current;
        }

        return { loopLength, repetitions, textWidth };
      });
    };

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    resizeObserver?.observe(svg);
    if (!resizeObserver) window.addEventListener("resize", measure);
    document.fonts.addEventListener("loadingdone", measure);

    void document.fonts
      .load(HEART_FONT, `${HEART_PHRASE}${HEART_SEPARATOR}${HEART_PHRASE}`)
      .then(
        () => {
          if (disposed) return;
          fontReady = true;
          measure();
        },
        (error: unknown) => {
          if (!disposed) {
            console.error(
              "Could not load the Wedding Ceremony heart font.",
              error
            );
          }
        }
      );

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", measure);
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const repeatedText = metrics
    ? repeatHeartPhrase(metrics.repetitions)
    : HEART_PHRASE;

  return (
    <svg
      ref={svgRef}
      className="heart-text"
      viewBox="0 0 420 340"
      role="img"
      aria-label={HEART_PHRASE}
    >
      <defs>
        <path ref={pathRef} id={heartPathId} d={HEART_PATH_DATA} />
      </defs>
      <text
        fill="#a56c76"
        opacity="1"
        fontFamily="Cormorant Garamond, serif"
        fontSize="22"
        fontStyle="normal"
        fontWeight="500"
        letterSpacing="0.8"
      >
        <textPath
          href={`#${heartPathId}`}
          startOffset="0"
          textLength={metrics?.loopLength}
          lengthAdjust="spacing"
          xmlSpace="preserve"
        >
          {repeatedText}
          {metrics && !prefersReducedMotion && (
            <animate
              attributeName="startOffset"
              from="0"
              to={String(metrics.loopLength)}
              dur="32s"
              calcMode="linear"
              repeatCount="indefinite"
            />
          )}
        </textPath>
      </text>
      <image
        href="/images/wedding-rings.png"
        x="143"
        y="124.4"
        width="134"
        height="91.25"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      />
      <text
        ref={measurementRef}
        x="-10000"
        y="-10000"
        aria-hidden="true"
        visibility="hidden"
        fontFamily="Cormorant Garamond, serif"
        fontSize="22"
        fontStyle="normal"
        fontWeight="500"
        letterSpacing="0.8"
        xmlSpace="preserve"
      />
    </svg>
  );
});

export default function WeddingCeremony({
  config = WEDDING_CEREMONY_CONFIG
}: WeddingCeremonyProps) {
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
      { threshold: 0.15 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <CeremonySection
      ref={sectionRef}
      id="wedding-ceremony"
      aria-labelledby="ceremony-heading"
      data-visible={isVisible}
    >
      <div className="ceremony-inner">
        <header className="section-heading">
          <span className="heading-accent" aria-hidden="true" />
          <h2 id="ceremony-heading" className="section-heading-text">
            WEDDING CEREMONY
          </h2>
        </header>

        <div className="family-grid">
          {[config.groom, config.bride].map((person) => (
            <section
              className="family-info"
              key={person.familyName}
              aria-label={`${person.familyName} family`}
            >
              <h3 className="family-heading">
                <span>{person.familyName}</span>
              </h3>
              <div className="parents">
                <p>Ông: {person.father}</p>
                <p>Bà: {person.mother}</p>
              </div>
              <p className="address">{person.address}</p>
            </section>
          ))}
        </div>

        <div className="portrait-grid">
          <figure className="portrait-slot">
            <div className="portrait-frame">
              <img
                className="portrait"
                src={config.groom.portrait}
                alt={`Chân dung chú rể ${config.groom.fullName}`}
                style={{ objectPosition: config.groom.objectPosition }}
              />
            </div>
          </figure>
          <AnimatedHeartText />
          <figure className="portrait-slot">
            <div className="portrait-frame">
              <img
                className="portrait"
                src={config.bride.portrait}
                alt={`Chân dung cô dâu ${config.bride.fullName}`}
                style={{ objectPosition: config.bride.objectPosition }}
              />
            </div>
          </figure>
        </div>

        <div className="names-grid">
          <div className="person-name-block">
            <h3 className="person-name">{config.groom.name}</h3>
            <p className="person-role">{config.groom.role}</p>
          </div>
          <span aria-hidden="true" />
          <div className="person-name-block">
            <h3 className="person-name">{config.bride.name}</h3>
            <p className="person-role">{config.bride.role}</p>
          </div>
        </div>
      </div>
    </CeremonySection>
  );
}
