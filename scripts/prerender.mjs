import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const projectRoot = process.cwd();
const htmlPath = resolve(projectRoot, 'dist/index.html');
const serverEntryPath = resolve(projectRoot, 'dist-server/entry-server.js');
const { getPrerenderImageUrls, render } = await import(pathToFileURL(serverEntryPath).href);
const imageUrls = await getPrerenderImageUrls();
const { html, styleTags } = render(imageUrls);

if (!html.includes('Hẹn gặp bạn nhé!') || !html.includes('THE WEDDING OF')) {
  throw new Error('Prerendered HTML is missing wedding content.');
}

let document = await readFile(htmlPath, 'utf8');
const rootPlaceholder = '<div id="root"></div>';

if (!document.includes(rootPlaceholder)) {
  throw new Error('Could not find the HTML root placeholder.');
}

document = document.replace(
  rootPlaceholder,
  `<div id="root">${html}</div>`,
);
const escapeHtmlAttr = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');

const assertHttpsUrl = (slotId, url) => {
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error(`Managed image URL for "${slotId}" must use HTTPS.`);
  }
};

const criticalImageSlots = [
  'opening-background',
  'opening-envelope',
  'opening-wax-seal',
];
const preloadLinks = criticalImageSlots.flatMap((slotId) => {
  const url = imageUrls[slotId];
  if (!url) return [];
  assertHttpsUrl(slotId, url);
  const fetchPriority =
    slotId === 'opening-background' ? ' fetchpriority="high"' : '';
  return [
    `<link rel="preload" as="image" href="${escapeHtmlAttr(url)}"${fetchPriority} />`,
  ];
});

const heroDesktopBg = imageUrls['bg-hero-desktop'];
const heroMobileBg = imageUrls['bg-hero-mobile'] || heroDesktopBg;
if (heroDesktopBg) {
  assertHttpsUrl('bg-hero-desktop', heroDesktopBg);
  preloadLinks.push(
    `<link rel="preload" as="image" href="${escapeHtmlAttr(heroDesktopBg)}" media="(min-width: 768px)" />`,
  );
}
if (heroMobileBg) {
  assertHttpsUrl(
    imageUrls['bg-hero-mobile'] ? 'bg-hero-mobile' : 'bg-hero-desktop',
    heroMobileBg,
  );
  preloadLinks.push(
    `<link rel="preload" as="image" href="${escapeHtmlAttr(heroMobileBg)}" media="(max-width: 767px)" />`,
  );
}
const imageUrlBootstrap = `<script id="wedding-image-urls" type="application/json">${JSON.stringify(
  imageUrls,
).replaceAll('<', '\\u003c')}</script>`;
document = document.replace(
  '</head>',
  `${preloadLinks.join('\n')}\n${imageUrlBootstrap}\n${styleTags}\n  </head>`,
);

await writeFile(htmlPath, document);
