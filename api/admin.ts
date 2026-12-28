import { del, list } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdminRequest } from "../src/admin-session.js";
import {
  getImageBlobPath,
  getImageBlobPrefix,
  getImageSlot,
  imageSlots,
  type ImageSlotId,
} from "../src/image-slots.js";
import { getWeddingPublicState } from "../src/blob-images.js";
import { getBlobToken } from "../src/blob-token.js";
import {
  getAvailableMusicTracks,
  getTrackBlob,
  MAX_MUSIC_TRACKS,
  MUSIC_TRACK_PREFIX,
  readMusicPlaylist,
  writeMusicPlaylist,
  type MusicTrack,
} from "../src/music.js";
import {
  isValidImageSlotId,
  normalizeAlbumOrder,
  normalizeAlbumConfig,
  normalizeGiftConfig,
  normalizeHttpsUrl,
  normalizeRetroOrder,
  normalizeStory,
  normalizeStoryLeftOrder,
  normalizeStoryRightOrder,
} from "../src/wedding-config.js";
import {
  readStoredWeddingConfig,
  writeWeddingConfig,
} from "../src/wedding-config-blob.js";

const responseHeaders = {
  "Cache-Control": "no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: responseHeaders,
  });
}

function authorizeAdmin(request: Request): Response | null {
  if (!process.env.ADMIN_PASSWORD) {
    return jsonResponse(
      { error: "Admin password is not configured on the server." },
      503,
    );
  }

  if (!isAdminRequest(request)) {
    return jsonResponse({ error: "Incorrect admin password." }, 401);
  }

  return null;
}

function requireBlobToken(): Response | null {
  if (!getBlobToken()) {
    return jsonResponse(
      {
        error:
          "Vercel Blob is not configured. Connect a Blob store and add its read-write token.",
      },
      503,
    );
  }
  return null;
}

function getBlobUploadCallbackUrl(request: Request): string | undefined {
  // Vercel Blob 2.9 derives production and preview hosts from Vercel's runtime
  // environment. Local requests need a public tunnel base URL because Blob
  // cannot call a localhost callback.
  if (process.env.VERCEL === "1") return undefined;
  const publicBaseUrl = process.env.VERCEL_BLOB_CALLBACK_URL?.trim();
  if (!publicBaseUrl) {
    throw new Error(
      "Set VERCEL_BLOB_CALLBACK_URL to a publicly reachable base URL for local Blob uploads.",
    );
  }
  const callbackPath = new URL(request.url).pathname;
  return new URL(callbackPath, `${publicBaseUrl.replace(/\/$/, "")}/`).toString();
}

async function cleanupPreviousSlotBlobs(
  slotId: ImageSlotId,
  keepPathname: string,
): Promise<void> {
  const token = getBlobToken();
  const { blobs } = await list({
    prefix: getImageBlobPrefix(slotId),
    token,
  });
  const previousImages = blobs.filter(
    (existingBlob) => existingBlob.pathname !== keepPathname,
  );
  if (previousImages.length > 0) {
    await del(
      previousImages.map((oldBlob) => oldBlob.url),
      { token },
    );
  }
}

export async function GET(request: Request): Promise<Response> {
  const authError = authorizeAdmin(request);
  if (authError) return authError;
  const blobError = requireBlobToken();
  if (blobError) return blobError;

  try {
    const [state, musicTracks] = await Promise.all([
      getWeddingPublicState(),
      getAvailableMusicTracks(),
    ]);
    return jsonResponse({
      slots: imageSlots.map((slot) => ({
        id: slot.id,
        label: slot.label,
        group: slot.group,
        width: slot.width,
        height: slot.height,
        optional: slot.optional,
        preserveQrSharpness: slot.preserveQrSharpness,
        preserveTransparency: slot.preserveTransparency,
        previewUrl: state.images[slot.id] ?? "",
      })),
      retroOrder: state.retroOrder,
      heroBackgroundDesktop: state.heroBackgroundDesktop,
      heroBackgroundMobile: state.heroBackgroundMobile,
      story: state.story,
      storyLeftOrder: state.storyLeftOrder,
      storyRightOrder: state.storyRightOrder,
      albumOrder: state.albumOrder,
      album: state.album,
      gift: state.gift,
      musicTracks,
    });
  } catch (error) {
    console.error("Could not list wedding images from Vercel Blob.", error);
    const tokenRejected =
      error instanceof Error &&
      /access denied|valid token/i.test(error.message);
    return jsonResponse(
      {
        error: tokenRejected
          ? "Vercel Blob rejected BLOB_READ_WRITE_TOKEN. Verify that it is the read-write token for the Blob store connected to this Vercel project."
          : "Could not read the Vercel Blob image store.",
      },
      503,
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const blobError = requireBlobToken();
  if (blobError) return blobError;

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, 400);
  }

  try {
    const result = await handleUpload({
      body,
      request,
      token: getBlobToken(),
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const authError = authorizeAdmin(request);
        if (authError) {
          throw new Error(
            authError.status === 503
              ? "Admin password is not configured on the server."
              : "Incorrect admin password.",
          );
        }

        let payload: { kind?: unknown; slotId?: unknown; title?: unknown };
        try {
          payload = JSON.parse(clientPayload ?? "") as { slotId?: unknown };
        } catch {
          throw new Error("Choose a valid image slot.");
        }

        if (payload.kind === "music") {
          if (
            !pathname.startsWith(MUSIC_TRACK_PREFIX) ||
            !pathname.endsWith(".mp3") ||
            typeof payload.title !== "string" ||
            !payload.title.trim() ||
            payload.title.length > 100
          ) {
            throw new Error("Choose a valid MP3 track and title.");
          }
          if ((await getAvailableMusicTracks()).length >= MAX_MUSIC_TRACKS) {
            throw new Error(
              `The playlist can contain at most ${MAX_MUSIC_TRACKS} tracks.`,
            );
          }
          return {
            allowedContentTypes: ["audio/mpeg"],
            maximumSizeInBytes: 30 * 1024 * 1024,
            addRandomSuffix: true,
            callbackUrl: getBlobUploadCallbackUrl(request),
            tokenPayload: JSON.stringify({
              kind: "music",
              title: payload.title.trim(),
            }),
          };
        }

        if (payload.kind !== "image" || typeof payload.slotId !== "string") {
          throw new Error("Choose a valid image slot.");
        }
        const slot = getImageSlot(payload.slotId);
        if (!slot) throw new Error("Unknown image slot.");

        const allowedPaths = [
          getImageBlobPath(slot.id, "image/webp"),
          getImageBlobPath(slot.id, "image/png"),
        ];
        if (!allowedPaths.includes(pathname)) {
          throw new Error("Upload path does not match the selected image slot.");
        }

        return {
          allowedContentTypes: ["image/webp", "image/png"],
          maximumSizeInBytes: 20 * 1024 * 1024,
          addRandomSuffix: true,
          callbackUrl: getBlobUploadCallbackUrl(request),
          tokenPayload: JSON.stringify({ kind: "image", slotId: slot.id }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        if (!tokenPayload) throw new Error("Missing image slot metadata.");

        const payload = JSON.parse(tokenPayload) as {
          kind?: unknown;
          slotId?: unknown;
          title?: unknown;
        };
        if (payload.kind === "music") {
          if (
            typeof payload.title !== "string" ||
            !blob.pathname.startsWith(MUSIC_TRACK_PREFIX) ||
            blob.contentType !== "audio/mpeg"
          ) {
            throw new Error("Completed upload is not a valid MP3 track.");
          }
          return;
        }
        if (payload.kind !== "image") {
          throw new Error("Invalid upload type.");
        }
        if (typeof payload.slotId !== "string") {
          throw new Error("Invalid image slot metadata.");
        }

        const slot = getImageSlot(payload.slotId);
        if (!slot || !blob.pathname.startsWith(getImageBlobPrefix(slot.id))) {
          throw new Error("Completed upload does not match an image slot.");
        }

        await cleanupPreviousSlotBlobs(slot.id, blob.pathname);
        const currentConfig = await readStoredWeddingConfig();
        const nextImages = {
          ...currentConfig.images,
          [slot.id]: blob.url,
        };
        await writeWeddingConfig({
          ...currentConfig,
          images: nextImages,
          heroBackgroundDesktop:
            slot.id === "bg-hero-desktop"
              ? blob.url
              : currentConfig.heroBackgroundDesktop,
          heroBackgroundMobile:
            slot.id === "bg-hero-mobile"
              ? blob.url
              : currentConfig.heroBackgroundMobile,
        });
      },
    });
    return jsonResponse(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not upload the image.";
    const status = /incorrect admin password/i.test(message)
      ? 401
      : /admin password is not configured/i.test(message)
        ? 503
        : 400;
    return jsonResponse({ error: message }, status);
  }
}

export async function PUT(request: Request): Promise<Response> {
  const authError = authorizeAdmin(request);
  if (authError) return authError;
  const blobError = requireBlobToken();
  if (blobError) return blobError;

  try {
    const body = (await request.json()) as {
      tracks?: { pathname?: unknown; title?: unknown; enabled?: unknown }[];
      imageSlot?: { slotId?: unknown; url?: unknown; pathname?: unknown };
      heroBackgroundDesktop?: unknown;
      heroBackgroundMobile?: unknown;
      retroOrder?: unknown;
      story?: unknown;
      storyLeftOrder?: unknown;
      storyRightOrder?: unknown;
      albumOrder?: unknown;
      album?: unknown;
      gift?: unknown;
    } | null;

    if (!body || typeof body !== "object") {
      return jsonResponse({ error: "Invalid request payload." }, 400);
    }

    if (body.imageSlot) {
      const { slotId, url, pathname } = body.imageSlot;
      if (
        !isValidImageSlotId(slotId) ||
        typeof url !== "string" ||
        !url.startsWith("https://") ||
        typeof pathname !== "string" ||
        !pathname.startsWith(getImageBlobPrefix(slotId))
      ) {
        return jsonResponse({ error: "Invalid image slot update." }, 400);
      }

      const token = getBlobToken();
      const { blobs } = await list({
        prefix: getImageBlobPrefix(slotId),
        token,
      });
      const matched = blobs.find(
        (blob) => blob.pathname === pathname && blob.url === url,
      );
      if (!matched) {
        return jsonResponse({ error: "Uploaded image was not found in Blob." }, 404);
      }

      await cleanupPreviousSlotBlobs(slotId, pathname);
      const currentConfig = await readStoredWeddingConfig();
      const nextConfig = {
        ...currentConfig,
        images: {
          ...currentConfig.images,
          [slotId]: url,
        },
        heroBackgroundDesktop:
          slotId === "bg-hero-desktop"
            ? url
            : currentConfig.heroBackgroundDesktop,
        heroBackgroundMobile:
          slotId === "bg-hero-mobile"
            ? url
            : currentConfig.heroBackgroundMobile,
      };
      await writeWeddingConfig(nextConfig);
      return jsonResponse({
        savedSlot: { id: slotId, previewUrl: url },
        heroBackgroundDesktop: nextConfig.heroBackgroundDesktop,
        heroBackgroundMobile: nextConfig.heroBackgroundMobile,
        retroOrder: nextConfig.retroOrder,
        story: nextConfig.story,
        storyLeftOrder: nextConfig.storyLeftOrder,
        storyRightOrder: nextConfig.storyRightOrder,
        albumOrder: nextConfig.albumOrder,
        album: nextConfig.album,
        gift: nextConfig.gift,
      });
    }

    if (
      body.heroBackgroundDesktop !== undefined ||
      body.heroBackgroundMobile !== undefined ||
      body.retroOrder !== undefined ||
      body.story !== undefined ||
      body.storyLeftOrder !== undefined ||
      body.storyRightOrder !== undefined ||
      body.albumOrder !== undefined ||
      body.album !== undefined ||
      body.gift !== undefined
    ) {
      const currentConfig = await readStoredWeddingConfig();
      const nextImages = { ...currentConfig.images };
      const nextHeroDesktop =
        body.heroBackgroundDesktop !== undefined
          ? normalizeHttpsUrl(body.heroBackgroundDesktop)
          : currentConfig.heroBackgroundDesktop;
      const nextHeroMobile =
        body.heroBackgroundMobile !== undefined
          ? normalizeHttpsUrl(body.heroBackgroundMobile)
          : currentConfig.heroBackgroundMobile;

      if (nextHeroDesktop) {
        nextImages["bg-hero-desktop"] = nextHeroDesktop;
      } else if (body.heroBackgroundDesktop !== undefined) {
        delete nextImages["bg-hero-desktop"];
      }

      if (nextHeroMobile) {
        nextImages["bg-hero-mobile"] = nextHeroMobile;
      } else if (body.heroBackgroundMobile !== undefined) {
        delete nextImages["bg-hero-mobile"];
      }

      const nextConfig = {
        ...currentConfig,
        images: nextImages,
        heroBackgroundDesktop: nextHeroDesktop,
        heroBackgroundMobile: nextHeroMobile,
        retroOrder:
          body.retroOrder !== undefined
            ? normalizeRetroOrder(body.retroOrder)
            : currentConfig.retroOrder,
        story: body.story === undefined ? currentConfig.story : normalizeStory(body.story),
        storyLeftOrder:
          body.storyLeftOrder !== undefined
            ? normalizeStoryLeftOrder(body.storyLeftOrder)
            : currentConfig.storyLeftOrder,
        storyRightOrder:
          body.storyRightOrder !== undefined
            ? normalizeStoryRightOrder(body.storyRightOrder)
            : currentConfig.storyRightOrder,
        albumOrder:
          body.albumOrder !== undefined
            ? normalizeAlbumOrder(body.albumOrder)
            : currentConfig.albumOrder,
        album:
          body.album !== undefined
            ? normalizeAlbumConfig(body.album)
            : currentConfig.album,
        gift:
          body.gift !== undefined
            ? normalizeGiftConfig(body.gift)
            : currentConfig.gift,
      };
      await writeWeddingConfig(nextConfig);
      return jsonResponse({
        heroBackgroundDesktop: nextConfig.heroBackgroundDesktop,
        heroBackgroundMobile: nextConfig.heroBackgroundMobile,
        retroOrder: nextConfig.retroOrder,
        story: nextConfig.story,
        storyLeftOrder: nextConfig.storyLeftOrder,
        storyRightOrder: nextConfig.storyRightOrder,
        albumOrder: nextConfig.albumOrder,
        album: nextConfig.album,
        gift: nextConfig.gift,
      });
    }

    if (
      !Array.isArray(body.tracks) ||
      body.tracks.length > MAX_MUSIC_TRACKS
    ) {
      return jsonResponse({ error: "Invalid music playlist." }, 400);
    }

    const tracks: MusicTrack[] = [];
    const seenPathnames = new Set<string>();
    for (const candidate of body.tracks) {
      if (
        !candidate ||
        typeof candidate.pathname !== "string" ||
        typeof candidate.title !== "string" ||
        typeof candidate.enabled !== "boolean" ||
        !candidate.title.trim() ||
        candidate.title.length > 100
      ) {
        return jsonResponse({ error: "Invalid music track details." }, 400);
      }
      if (seenPathnames.has(candidate.pathname)) {
        return jsonResponse({ error: "Duplicate music track." }, 400);
      }
      const current = await getTrackBlob(candidate.pathname);
      if (!current) {
        return jsonResponse({ error: "Unknown music track." }, 400);
      }
      seenPathnames.add(candidate.pathname);
      tracks.push({
        ...current,
        title: candidate.title.trim(),
        enabled: candidate.enabled,
      });
    }

    await writeMusicPlaylist(tracks);
    return jsonResponse({ musicTracks: tracks });
  } catch (error) {
    console.error("Could not save admin changes to Vercel Blob.", error);
    return jsonResponse({ error: "Could not save changes to Vercel Blob." }, 503);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const authError = authorizeAdmin(request);
  if (authError) return authError;
  const blobError = requireBlobToken();
  if (blobError) return blobError;

  try {
    const body = (await request.json()) as {
      pathname?: unknown;
      slotId?: unknown;
    } | null;

    if (body && body.slotId !== undefined) {
      if (!isValidImageSlotId(body.slotId)) {
        return jsonResponse({ error: "Invalid image slot." }, 400);
      }
      const slot = getImageSlot(body.slotId);
      if (!slot || !slot.optional) {
        return jsonResponse(
          { error: "This image slot can only be replaced, not removed." },
          400,
        );
      }

      const token = getBlobToken();
      const { blobs } = await list({
        prefix: getImageBlobPrefix(slot.id),
        token,
      });
      if (blobs.length > 0) {
        await del(
          blobs.map((blob) => blob.url),
          { token },
        );
      }

      const currentConfig = await readStoredWeddingConfig();
      const nextImages = { ...currentConfig.images };
      delete nextImages[slot.id];
      await writeWeddingConfig({
        ...currentConfig,
        images: nextImages,
        heroBackgroundDesktop:
          slot.id === "bg-hero-desktop"
            ? ""
            : currentConfig.heroBackgroundDesktop,
        heroBackgroundMobile:
          slot.id === "bg-hero-mobile"
            ? ""
            : currentConfig.heroBackgroundMobile,
      });

      return jsonResponse({ removedSlotId: slot.id });
    }

    if (
      !body ||
      typeof body.pathname !== "string" ||
      !body.pathname.startsWith(MUSIC_TRACK_PREFIX)
    ) {
      return jsonResponse({ error: "Invalid music track." }, 400);
    }
    const track = await getTrackBlob(body.pathname);
    if (!track) return jsonResponse({ error: "Music track not found." }, 404);

    const remaining = (await readMusicPlaylist()).filter(
      (item) => item.pathname !== track.pathname,
    );
    await writeMusicPlaylist(remaining);
    await del(track.url, { token: getBlobToken() });
    return jsonResponse({ musicTracks: remaining });
  } catch (error) {
    console.error("Could not delete item from Vercel Blob.", error);
    return jsonResponse({ error: "Could not delete the selected item." }, 503);
  }
}
