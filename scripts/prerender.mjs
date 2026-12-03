import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const projectRoot = process.cwd();
const htmlPath = resolve(projectRoot, 'dist/index.html');
const serverEntryPath = resolve(projectRoot, 'dist-server/entry-server.js');
const { getPrerenderImageUrls, render } = await import(pathToFileURL(serverEntryPath).href);
const imageUrls = await getPrerenderImageUrls();
const { html, styleTags } = render(imageUrls);

if (!html.includes('Hẹn gặp bạn nhé!') || !html.includes('WELCOME TO OUR WEDDING')) {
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
const criticalImageSlots = [
  'opening-background',
  'opening-envelope',
  'opening-wax-seal',
];
const preloadLinks = criticalImageSlots.flatMap((slotId) => {
  const url = imageUrls[slotId];
  if (!url) return [];
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error(`Managed image URL for "${slotId}" must use HTTPS.`);
  }
  const fetchPriority =
    slotId === 'opening-background' ? ' fetchpriority="high"' : '';
  const escapedUrl = url
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
  return [
    `<link rel="preload" as="image" href="${escapedUrl}"${fetchPriority} />`,
  ];
});
const imageUrlBootstrap = `<script id="wedding-image-urls" type="application/json">${JSON.stringify(
  imageUrls,
).replaceAll('<', '\\u003c')}</script>`;
document = document.replace(
  '</head>',
  `${preloadLinks.join('\n')}\n${imageUrlBootstrap}\n${styleTags}\n  </head>`,
);

await writeFile(htmlPath, document);
