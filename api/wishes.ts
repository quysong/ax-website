import { getBlobToken } from "../src/blob-token.js";
import {
  appendBlobWish,
  readBlobWishes,
  type PublicWish,
} from "../src/wishes.js";

async function readSheetWishes(): Promise<PublicWish[]> {
  const endpoint = process.env.GOOGLE_SCRIPT_APP;
  if (!endpoint) return [];

  const url = new URL(endpoint);
  url.searchParams.set("action", "wishes");
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Apps Script returned HTTP ${response.status}.`);
  }
  const result = (await response.json()) as { wishes?: unknown };
  if (!Array.isArray(result.wishes)) {
    throw new Error("Apps Script returned an invalid wishes list.");
  }

  return result.wishes
    .filter(
      (wish): wish is PublicWish =>
        typeof wish === "object" &&
        wish !== null &&
        typeof (wish as PublicWish).name === "string" &&
        typeof (wish as PublicWish).message === "string",
    )
    .slice(-50)
    .map(({ name, message, submittedAt }) => ({
      name: name.trim().slice(0, 120),
      message: message.trim().slice(0, 1000),
      submittedAt:
        typeof submittedAt === "string" ? submittedAt.trim().slice(0, 40) : "",
    }))
    .filter((wish) => wish.name.length > 0 && wish.message.length > 0);
}

function mergeWishes(primary: PublicWish[], secondary: PublicWish[]): PublicWish[] {
  const seen = new Set<string>();
  const combined: PublicWish[] = [];

  for (const wish of [...primary, ...secondary]) {
    const key = `${wish.name.toLowerCase()}|${wish.message}|${wish.submittedAt}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(wish);
  }

  return combined
    .sort((a, b) => {
      const timeA = Date.parse(a.submittedAt);
      const timeB = Date.parse(b.submittedAt);
      if (Number.isFinite(timeA) && Number.isFinite(timeB)) {
        return timeB - timeA;
      }
      if (Number.isFinite(timeB)) return 1;
      if (Number.isFinite(timeA)) return -1;
      return 0;
    })
    .slice(0, 50);
}

export async function GET(): Promise<Response> {
  const hasBlob = Boolean(getBlobToken());
  const hasSheet = Boolean(process.env.GOOGLE_SCRIPT_APP);

  if (!hasBlob && !hasSheet) {
    return Response.json(
      { wishes: [] },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  }

  let blobWishes: PublicWish[] = [];
  let sheetWishes: PublicWish[] = [];
  let blobFailed = false;
  let sheetFailed = false;

  if (hasBlob) {
    try {
      blobWishes = await readBlobWishes();
    } catch (error) {
      blobFailed = true;
      console.error("Could not load wedding wishes from Vercel Blob.", error);
    }
  }

  if (hasSheet) {
    try {
      sheetWishes = await readSheetWishes();
    } catch (error) {
      sheetFailed = true;
      console.error("Could not load consented guest wishes from Google Sheets.", error);
    }
  }

  if ((hasBlob && blobFailed) && (!hasSheet || sheetFailed)) {
    return Response.json(
      { error: "Could not load guest wishes." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const wishes = mergeWishes(blobWishes, sheetWishes);

  return Response.json(
    { wishes },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}

export async function POST(request: Request): Promise<Response> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { error: "Yêu cầu gửi lời chúc không hợp lệ." },
      { status: 400 },
    );
  }

  if (!payload || typeof payload !== "object") {
    return Response.json(
      { error: "Vui lòng nhập đầy đủ tên và lời chúc." },
      { status: 400 },
    );
  }

  const data = payload as { name?: unknown; message?: unknown };
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (!name || name.length > 120 || !message || message.length > 1000) {
    return Response.json(
      { error: "Vui lòng nhập tên (tối đa 120 ký tự) và lời chúc (tối đa 1000 ký tự)." },
      { status: 400 },
    );
  }

  const wish: PublicWish = {
    name,
    message,
    submittedAt: new Date().toISOString(),
  };

  if (getBlobToken()) {
    try {
      const savedWishes = await appendBlobWish(wish);
      return Response.json(
        { ok: true, wish, wishes: savedWishes.slice(0, 50) },
        { headers: { "Cache-Control": "no-store, max-age=0" } },
      );
    } catch (error) {
      console.error("Could not save wedding wish to Vercel Blob.", error);
      return Response.json(
        { error: "Không thể lưu lời chúc lúc này. Bạn vui lòng thử lại nhé." },
        { status: 503 },
      );
    }
  }

  return Response.json(
    { error: "Hệ thống lưu lời chúc chưa được cấu hình." },
    { status: 503 },
  );
}
