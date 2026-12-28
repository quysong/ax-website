import { list, put } from "@vercel/blob";
import { getBlobToken } from "./blob-token.js";
import {
  createDefaultWeddingConfig,
  normalizeAlbumOrder,
  normalizeAlbumConfig,
  normalizeGiftConfig,
  normalizeHttpsUrl,
  normalizeImageMap,
  normalizeRetroOrder,
  normalizeStory,
  normalizeStoryLeftOrder,
  normalizeStoryRightOrder,
  WEDDING_CONFIG_PATH,
  type WeddingConfig,
} from "./wedding-config.js";

export async function readStoredWeddingConfig(): Promise<WeddingConfig> {
  const fallback = createDefaultWeddingConfig();
  const token = getBlobToken();
  if (!token) return fallback;

  const { blobs } = await list({ prefix: WEDDING_CONFIG_PATH, token });
  const manifest = blobs.find((blob) => blob.pathname === WEDDING_CONFIG_PATH);
  if (!manifest) return fallback;

  const response = await fetch(manifest.url, { cache: "no-store" });
  if (!response.ok) return fallback;

  try {
    const data = (await response.json()) as Partial<WeddingConfig>;
    const images = normalizeImageMap(data.images);
    const heroBackgroundDesktop =
      images["bg-hero-desktop"] ||
      normalizeHttpsUrl(data.heroBackgroundDesktop);
    const heroBackgroundMobile =
      images["bg-hero-mobile"] ||
      normalizeHttpsUrl(data.heroBackgroundMobile);

    if (heroBackgroundDesktop) {
      images["bg-hero-desktop"] = heroBackgroundDesktop;
    }
    if (heroBackgroundMobile) {
      images["bg-hero-mobile"] = heroBackgroundMobile;
    }

    return {
      images,
      heroBackgroundDesktop,
      heroBackgroundMobile,
      retroOrder: normalizeRetroOrder(data.retroOrder),
      story: normalizeStory(data.story),
      storyLeftOrder: normalizeStoryLeftOrder(data.storyLeftOrder),
      storyRightOrder: normalizeStoryRightOrder(data.storyRightOrder),
      albumOrder: normalizeAlbumOrder(data.albumOrder),
      album: normalizeAlbumConfig(data.album),
      gift: normalizeGiftConfig(data.gift),
    };
  } catch {
    return fallback;
  }
}

export async function writeWeddingConfig(config: WeddingConfig): Promise<void> {
  const images = normalizeImageMap(config.images);
  const heroBackgroundDesktop =
    images["bg-hero-desktop"] ||
    normalizeHttpsUrl(config.heroBackgroundDesktop);
  const heroBackgroundMobile =
    images["bg-hero-mobile"] ||
    normalizeHttpsUrl(config.heroBackgroundMobile);

  if (heroBackgroundDesktop) {
    images["bg-hero-desktop"] = heroBackgroundDesktop;
  } else {
    delete images["bg-hero-desktop"];
  }

  if (heroBackgroundMobile) {
    images["bg-hero-mobile"] = heroBackgroundMobile;
  } else {
    delete images["bg-hero-mobile"];
  }

  const normalized: WeddingConfig = {
    images,
    heroBackgroundDesktop,
    heroBackgroundMobile,
    retroOrder: normalizeRetroOrder(config.retroOrder),
    story: normalizeStory(config.story),
    storyLeftOrder: normalizeStoryLeftOrder(config.storyLeftOrder),
    storyRightOrder: normalizeStoryRightOrder(config.storyRightOrder),
    albumOrder: normalizeAlbumOrder(config.albumOrder),
    album: normalizeAlbumConfig(config.album),
    gift: normalizeGiftConfig(config.gift),
  };

  await put(WEDDING_CONFIG_PATH, JSON.stringify(normalized), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    token: getBlobToken(),
  });
}
