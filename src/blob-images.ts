import { list } from "@vercel/blob";
import { getBlobToken } from "./blob-token.js";
import {
  getImageBlobPrefix,
  imageSlots,
  type ImageSlotId,
} from "./image-slots.js";
import {
  createDefaultWeddingConfig,
  type WeddingConfig,
} from "./wedding-config.js";
import { readStoredWeddingConfig } from "./wedding-config-blob.js";

export async function getManagedImageUrls(): Promise<
  Partial<Record<ImageSlotId, string>>
> {
  const state = await getWeddingPublicState();
  return state.images;
}

export async function getWeddingPublicState(): Promise<WeddingConfig> {
  const token = getBlobToken();
  if (!token) {
    return createDefaultWeddingConfig();
  }

  const [{ blobs }, storedConfig] = await Promise.all([
    list({ prefix: "wedding/", token }),
    readStoredWeddingConfig(),
  ]);

  const images: Partial<Record<ImageSlotId, string>> = {};

  for (const slot of imageSlots) {
    const slotBlobs = blobs
      .filter((blob) => blob.pathname.startsWith(getImageBlobPrefix(slot.id)))
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());

    const configUrl = storedConfig.images[slot.id];
    const newestBlob = slotBlobs[0];

    if (configUrl && slotBlobs.some((blob) => blob.url === configUrl)) {
      images[slot.id] = configUrl;
    } else if (newestBlob) {
      images[slot.id] = newestBlob.url;
    } else if (configUrl) {
      images[slot.id] = configUrl;
    }
  }

  return {
    images,
    heroBackgroundDesktop: images["bg-hero-desktop"] ?? "",
    heroBackgroundMobile: images["bg-hero-mobile"] ?? "",
    retroOrder: storedConfig.retroOrder,
    story: storedConfig.story,
    storyLeftOrder: storedConfig.storyLeftOrder,
    storyRightOrder: storedConfig.storyRightOrder,
    albumOrder: storedConfig.albumOrder,
    album: storedConfig.album,
    gift: storedConfig.gift,
  };
}
