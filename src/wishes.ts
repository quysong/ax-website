import { list, put } from "@vercel/blob";
import { getBlobToken } from "./blob-token.js";

export type PublicWish = {
  name: string;
  message: string;
  submittedAt: string;
};

export const WISHES_BLOB_PATH = "wedding/wishes.json";
export const MAX_STORED_WISHES = 200;

function normalizeWishList(value: unknown): PublicWish[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (wish): wish is PublicWish =>
        typeof wish === "object" &&
        wish !== null &&
        typeof (wish as PublicWish).name === "string" &&
        typeof (wish as PublicWish).message === "string",
    )
    .map((wish) => ({
      name: wish.name.trim().slice(0, 120),
      message: wish.message.trim().slice(0, 1000),
      submittedAt:
        typeof wish.submittedAt === "string"
          ? wish.submittedAt.trim().slice(0, 40)
          : "",
    }))
    .filter((wish) => wish.name.length > 0 && wish.message.length > 0);
}

export async function readBlobWishes(): Promise<PublicWish[]> {
  const token = getBlobToken();
  if (!token) return [];

  const { blobs } = await list({ prefix: WISHES_BLOB_PATH, token });
  const manifest = blobs.find((blob) => blob.pathname === WISHES_BLOB_PATH);
  if (!manifest) return [];

  const response = await fetch(manifest.url, { cache: "no-store" });
  if (!response.ok) return [];

  try {
    const parsed = (await response.json()) as unknown;
    return normalizeWishList(parsed);
  } catch {
    return [];
  }
}

export async function appendBlobWish(wish: PublicWish): Promise<PublicWish[]> {
  const token = getBlobToken();
  if (!token) {
    throw new Error("Vercel Blob is not configured for storing wishes.");
  }

  const current = await readBlobWishes();
  const next = [wish, ...current].slice(0, MAX_STORED_WISHES);
  await put(WISHES_BLOB_PATH, JSON.stringify(next), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    token,
  });
  return next;
}
