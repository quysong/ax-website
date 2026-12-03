import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import App from './App';
import { getManagedImageUrls } from './blob-images';
import type { ImageSlotId } from './image-slots';
import { GlobalStyle } from './styles';

export async function getPrerenderImageUrls(): Promise<
  Partial<Record<ImageSlotId, string>>
> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.warn(
      'BLOB_READ_WRITE_TOKEN is unavailable; prerendering without managed wedding images.',
    );
    return {};
  }
  return getManagedImageUrls();
}

export function render(
  initialImageUrls: Partial<Record<ImageSlotId, string>> = {},
) {
  const sheet = new ServerStyleSheet();

  try {
    const html = renderToString(
      sheet.collectStyles(
        <StrictMode>
          <GlobalStyle />
          <App initialImageUrls={initialImageUrls} />
        </StrictMode>,
      ),
    );

    return { html, styleTags: sheet.getStyleTags() };
  } finally {
    sheet.seal();
  }
}
