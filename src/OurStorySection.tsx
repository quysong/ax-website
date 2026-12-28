import { useEffect, useMemo, useRef, useState } from "react";
import { styled } from "styled-components";
import type { ImageSlotId, StoryLeftSlotId, StoryRightSlotId } from "./image-slots";
import { storyFallbacks, storyPhotos, type StoryConfig } from "./wedding-config";

type Props = {
  imageUrls: Partial<Record<ImageSlotId, string>>;
  leftOrder: StoryLeftSlotId[];
  rightOrder: StoryRightSlotId[];
  story: StoryConfig;
};

export default function OurStorySection({ imageUrls, leftOrder, rightOrder, story }: Props) {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(Math.max(0, story.milestones.length - 1));
  const [entered, setEntered] = useState(false);
  const [front, setFront] = useState(0);
  const [ready, setReady] = useState(false);
  const frontRef = useRef(0);
  const photos = useMemo(() => storyPhotos(imageUrls, leftOrder, rightOrder), [imageUrls, leftOrder, rightOrder]);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.src = photos[active] || storyFallbacks[active];
    image.decode().catch(() => undefined).finally(() => {
      if (cancelled) return;
      const next = 1 - frontRef.current;
      const layer = section.current?.querySelectorAll<HTMLImageElement>(".photo-layer")[next];
      if (layer) {
        layer.src = image.src;
        layer.style.objectPosition = `${story.milestones[active]?.x ?? 50}% ${story.milestones[active]?.y ?? 50}%`;
      }
      requestAnimationFrame(() => {
        if (cancelled) return;
        frontRef.current = next;
        setFront(next);
        setReady(true);
      });
    });
    return () => { cancelled = true; };
  }, [active, photos, story.milestones]);

  return (
    <Story id="story" ref={section} data-entered={entered} aria-labelledby="our-story-heading">
      <div className="journey">
        <h2 id="our-story-heading">{story.title}</h2>
        <div className="memory" aria-label={story.milestones[active]?.heading ?? story.title}>
          <img className="photo-layer" alt="" />
          <img className="photo-layer" data-front={front === 1} alt="" />
        </div>
        <ol aria-label={story.title}>
          {story.milestones.map(({ heading, description }, i) => (
            <li key={i} data-active={active === i} style={{ "--item": i } as React.CSSProperties}>
              <button type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
                <span className="dot" aria-hidden="true">
                  {active === i && (
                    <span className="heart"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 21s-8.2-5.2-10-10.2C.7 7.2 2.8 3.5 6.7 3.5c2.2 0 4 1.3 5.3 3.1 1.3-1.8 3.1-3.1 5.3-3.1 3.9 0 6 3.7 4.7 7.3C20.2 15.8 12 21 12 21Z" /></svg></span>
                  )}
                </span>
                <span className="copy">
                  <strong>{heading}</strong>
                  <span>{description}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="memory-help">Chạm vào từng dấu mốc để xem lại kỷ niệm.</p>
      </div>
      {!ready && <img className="preload" src={photos[active] || storyFallbacks[active]} alt="" aria-hidden="true" />}
    </Story>
  );
}

const Story = styled.section`
  --story-background: var(--wedding-section-bg);
  --story-title: #6E293B;
  --story-heading: #73090D;
  --story-description: #302824;
  --story-helper: #8B6264;
  --story-dot: #C58980;
  --story-dot-active: #6E2C3C;
  --story-line: #DEBDB8;
  --story-ring: #CF8D86;
  background: var(--story-background);
  color: var(--story-description);
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-block: clamp(64px, 5.5vw, 100px);
  overflow-x: clip;
  font-family: "Times New Roman", "Tinos", serif;

  @font-face {
    font-family: "Story Script";
    font-display: swap;
    src: url("/fonts/story/great-vibes-vietnamese-400-normal.woff2") format("woff2");
    unicode-range: U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;
  }
  @font-face {
    font-family: "Story Script";
    font-display: swap;
    src: url("/fonts/story/great-vibes-latin-400-normal.woff2") format("woff2");
    unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
  }

  .journey {
    width: min(80%, 1340px);
    margin-inline: auto;
    display: grid;
    grid-template-columns: 42% minmax(0, 53%);
    grid-template-areas: "photo title" "photo timeline" "photo helper";
    column-gap: 5%;
    align-items: center;
  }
  h2 {
    grid-area: title;
    margin: 0 0 clamp(10px, 1.3vw, 22px);
    color: var(--story-title);
    font: 400 clamp(68px, 6.7vw, 112px)/1.18 "Story Script", cursive;
    letter-spacing: 0;
    word-spacing: .025em;
    text-align: center;
    white-space: nowrap;
  }
  .memory {
    grid-area: photo;
    position: relative;
    width: 100%;
    aspect-ratio: 562 / 734;
    overflow: hidden;
    background: #eee5dc;
    opacity: 0;
    transition: opacity 1s ease;
  }
  .photo-layer {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    opacity: 0;
    transition: opacity 800ms cubic-bezier(.22, 1, .36, 1);
  }
  .photo-layer[data-front="true"] { opacity: 1; }
  ol {
    grid-area: timeline;
    position: relative;
    display: grid;
    row-gap: clamp(26px, 2.4vw, 40px);
    margin: 0;
    padding: 0 0 0 clamp(18px, 1.45vw, 24px);
    list-style: none;
  }
  li { position: relative; }
  li:not(:last-child)::after {
    content: "";
    position: absolute;
    left: 6px;
    top: 19px;
    bottom: calc(-1 * clamp(26px, 2.4vw, 40px) - 1px);
    width: 1px;
    background: var(--story-line);
  }
  button {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: 13px minmax(0, 1fr);
    column-gap: clamp(28px, 3vw, 50px);
    align-items: start;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }
  button:focus-visible { outline: 2px solid var(--story-ring); outline-offset: 7px; }
  .dot {
    position: relative;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 13px;
    height: 19px;
  }
  .dot::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: var(--story-dot);
    transform: translate(-50%, -50%);
    transition: background-color 300ms ease;
  }
  .dot .heart {
    position: absolute;
    z-index: 3;
    left: 50%;
    top: 50%;
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    color: #8B101C;
    transform: translate(-50%, -50%);
    animation: heart-appear 300ms ease both;
  }
  .heart svg { display: block; width: 100%; height: 100%; fill: currentColor; }
  li[data-active="true"] .dot::before, button:hover .dot::before { background: var(--story-dot-active); }
  li[data-active="true"] .dot::after {
    content: "";
    position: absolute;
    z-index: 1;
    left: 50%;
    top: 50%;
    width: 28px;
    height: 28px;
    border: 1px solid var(--story-ring);
    border-radius: 50%;
    background: var(--story-background);
    transform: translate(-50%, -50%);
  }
  li[data-active="true"] .dot::before {
    width: 13px;
    height: 13px;
  }
  .copy { display: block; max-width: 610px; }
  strong {
    display: block;
    margin: 0 0 5px;
    color: var(--story-heading);
    font-family: "Times New Roman", "Tinos", serif;
    font-size: clamp(30px, 2.51vw, 42px);
    font-style: italic;
    font-weight: 400;
    line-height: 1.1;
    letter-spacing: -.015em;
  }
  li:last-child strong {
    position: relative;
    z-index: 0;
    isolation: isolate;
  }
  @keyframes heart-appear {
    from { opacity: 0; scale: .8; }
    to { opacity: 1; scale: 1; }
  }
  .copy > span {
    display: block;
    color: var(--story-description);
    font-size: clamp(19px, 1.67vw, 28px);
    font-weight: 400;
    line-height: 1.16;
  }
  .memory-help {
    grid-area: helper;
    margin: clamp(28px, 2.5vw, 42px) 0 0 clamp(10px, .6vw, 12px);
    color: var(--story-helper);
    font-size: clamp(16px, 1.43vw, 24px);
    font-style: italic;
    line-height: 1.3;
  }
  &[data-entered="true"] .memory { opacity: 1; }
  &[data-entered="true"] h2,
  &[data-entered="true"] li,
  &[data-entered="true"] .memory-help { animation: story-reveal 850ms cubic-bezier(.22, 1, .36, 1) both; }
  &[data-entered="true"] h2 { animation-delay: 150ms; }
  &[data-entered="true"] li { animation-delay: calc(300ms + var(--item) * 120ms); }
  &[data-entered="true"] .memory-help { animation-delay: 780ms; }
  .preload { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
  @keyframes story-reveal { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

  @media (min-width: 768px) and (max-width: 1279px) {
    .journey { width: 90%; grid-template-columns: 42% minmax(0, 54%); column-gap: 4%; }
    h2 { font-size: clamp(56px, 6vw, 78px); }
    strong { font-size: clamp(28px, 3vw, 34px); }
    .copy > span { font-size: clamp(18px, 2vw, 22px); }
    ol { row-gap: clamp(22px, 2.2vw, 32px); }
  }
  @media (max-width: 767px) {
    min-height: auto;
    padding: 56px 24px;
    .journey {
      width: 100%;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: "title" "photo" "timeline" "helper";
      row-gap: 0;
    }
    h2 { font-size: clamp(39px, 11.5vw, 58px); margin: 0 0 20px; white-space: normal; }
    .memory { width: 100%; aspect-ratio: 4 / 5; margin-bottom: 30px; }
    ol { padding-left: 8px; row-gap: 26px; }
    li:not(:last-child)::after { left: 4px; top: 15px; bottom: calc(-26px - 1px); }
    button { grid-template-columns: 9px minmax(0, 1fr); column-gap: 30px; }
    .dot { width: 9px; height: 15px; }
    .dot::before { width: 9px; height: 9px; }
    li[data-active="true"] .dot::before { width: 9px; height: 9px; }
    li[data-active="true"] .dot::after { width: 21px; height: 21px; }
    .dot .heart { width: 12px; height: 12px; }
    strong { font-size: 27px; margin-bottom: 5px; }
    .copy > span { font-size: 18px; line-height: 1.4; }
    .memory-help { margin: 28px 0 0 -8px; font-size: 16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
`;
