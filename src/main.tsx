import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { imageSlots, type ImageSlotId } from './image-slots';
import { GlobalStyle } from './styles';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Missing root element');
}

const initialImageUrls = getInitialImageUrls(root.hasChildNodes());
const app = (
  <React.StrictMode>
    <GlobalStyle />
    <App initialImageUrls={initialImageUrls} />
  </React.StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}

function getInitialImageUrls(
  hasServerRenderedContent: boolean,
): Partial<Record<ImageSlotId, string>> {
  const bootstrap = document.getElementById('wedding-image-urls');
  if (bootstrap) {
    try {
      return parseImageUrls(JSON.parse(bootstrap.textContent ?? '{}'));
    } catch (error) {
      console.error('Could not read prerendered wedding image URLs.', error);
      return {};
    }
  }

  if (hasServerRenderedContent) return {};

  try {
    const cached = window.localStorage.getItem('wedding-image-urls');
    return cached ? parseImageUrls(JSON.parse(cached)) : {};
  } catch (error) {
    console.warn('Could not read cached wedding image URLs.', error);
    return {};
  }
}

function parseImageUrls(value: unknown): Partial<Record<ImageSlotId, string>> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  const source = value as Record<string, unknown>;
  const urls: Partial<Record<ImageSlotId, string>> = {};
  for (const slot of imageSlots) {
    const url = source[slot.id];
    if (typeof url === 'string' && url.startsWith('https://')) {
      urls[slot.id] = url;
    }
  }
  return urls;
}
