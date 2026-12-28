export type ImageSlotGroup =
  | "opening"
  | "hero-background"
  | "retro"
  | "couple"
  | "story"
  | "story-left"
  | "story-right"
  | "save-the-date"
  | "album"
  | "album-background"
  | "album-legacy"
  | "gift"
  | "thank-you"
  | "backgrounds";

export const memorySlots = [
  { id: "story-memory-1", label: "Gặp gỡ — Ảnh" },
  { id: "story-memory-2", label: "Đồng hành — Ảnh" },
  { id: "story-memory-3", label: "Kỷ niệm — Ảnh" },
  { id: "story-memory-4", label: "Và hôm nay — Ảnh" },
] as const;

export const albumSlotIds = [
  "album-spread-1", "album-spread-2", "album-spread-3", "album-spread-4", "album-spread-5",
  "album-spread-6", "album-spread-7", "album-spread-8", "album-spread-9", "album-spread-10",
] as const;
export type AlbumSlotId = (typeof albumSlotIds)[number];

export const legacyAlbumSlotIds = [
  "gallery-1", "gallery-2", "gallery-3", "gallery-4", "gallery-5", "gallery-6", "gallery-7", "gallery-8", "gallery-9", "gallery-10",
  "gallery-11", "gallery-12", "gallery-13", "gallery-14", "gallery-15", "gallery-16", "gallery-17", "gallery-18", "gallery-19", "gallery-20",
] as const;

export const imageSlots = [
  {
    id: "opening-background",
    label: "Mở thiệp — nền hoa",
    group: "opening",
    width: 1365,
    height: 768,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "opening-envelope",
    label: "Mở thiệp — phong bì",
    group: "opening",
    width: 1074,
    height: 676,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "opening-wax-seal",
    label: "Mở thiệp — con dấu AX",
    group: "opening",
    width: 204,
    height: 204,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: true,
  },
  {
    id: "hero",
    label: "Mở thiệp — ảnh trong phong bì",
    group: "opening",
    width: 1400,
    height: 1700,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-hero-desktop",
    label: "Hero Background — Desktop",
    group: "hero-background",
    width: 3840,
    height: 2160,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-hero-mobile",
    label: "Hero Background — Mobile",
    group: "hero-background",
    width: 2160,
    height: 3840,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "retro-1",
    label: "Retro — Ảnh cưới 1",
    group: "retro",
    width: 960,
    height: 1280,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "retro-2",
    label: "Retro — Ảnh cưới 2",
    group: "retro",
    width: 960,
    height: 1280,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "retro-3",
    label: "Retro — Ảnh cưới 3",
    group: "retro",
    width: 960,
    height: 1280,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "retro-4",
    label: "Retro — Ảnh cưới 4",
    group: "retro",
    width: 960,
    height: 1280,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "groom-portrait",
    label: "Giới thiệu — Chân dung chú rể",
    group: "couple",
    width: 900,
    height: 1200,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bride-portrait",
    label: "Giới thiệu — Chân dung cô dâu",
    group: "couple",
    width: 900,
    height: 1200,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  ...memorySlots.map(slot => ({
    ...slot,
    group: "story",
    width: 1200,
    height: 1500,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  } as const)),
  // Keep the original slot IDs readable for invitations created before the timeline.
  {
    id: "story-1",
    label: "Our Story (Trái) — Ảnh 1",
    group: "story-left",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "story-left-2",
    label: "Our Story (Trái) — Ảnh 2",
    group: "story-left",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "story-left-3",
    label: "Our Story (Trái) — Ảnh 3",
    group: "story-left",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "story-2",
    label: "Our Story (Phải) — Ảnh 1",
    group: "story-right",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "story-right-2",
    label: "Our Story (Phải) — Ảnh 2",
    group: "story-right",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "story-right-3",
    label: "Our Story (Phải) — Ảnh 3",
    group: "story-right",
    width: 960,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "save-the-date",
    label: "Save the Date — Ảnh khung vòm",
    group: "save-the-date",
    width: 1080,
    height: 1440,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-1",
    label: "Album Spread 01 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-2",
    label: "Album Spread 01 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-3",
    label: "Album Spread 02 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-4",
    label: "Album Spread 02 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-5",
    label: "Album Spread 03 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-6",
    label: "Album Spread 03 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-7",
    label: "Album Spread 04 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-8",
    label: "Album Spread 04 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-9",
    label: "Album Spread 05 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-10",
    label: "Album Spread 05 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-11",
    label: "Album Spread 06 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-12",
    label: "Album Spread 06 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-13",
    label: "Album Spread 07 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-14",
    label: "Album Spread 07 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-15",
    label: "Album Spread 08 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-16",
    label: "Album Spread 08 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-17",
    label: "Album Spread 09 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-18",
    label: "Album Spread 09 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-19",
    label: "Album Spread 10 — Ảnh trái",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "gallery-20",
    label: "Album Spread 10 — Ảnh phải",
    group: "album-legacy",
    width: 1800,
    height: 1200,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  ...albumSlotIds.map((id, index) => ({
    id,
    label: `Album Spread ${String(index + 1).padStart(2, "0")} — Ảnh hai trang`,
    group: "album",
    width: 3600,
    height: 1800,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  } as const)),
  {
    id: "gift-box",
    label: "Mừng cưới — Hình hộp quà",
    group: "gift",
    width: 800,
    height: 800,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: true,
  },
  {
    id: "qr-groom",
    label: "Mừng cưới — Mã QR chú rể",
    group: "gift",
    width: 1000,
    height: 1000,
    optional: true,
    preserveQrSharpness: true,
    preserveTransparency: false,
  },
  {
    id: "qr-bride",
    label: "Mừng cưới — Mã QR cô dâu",
    group: "gift",
    width: 1000,
    height: 1000,
    optional: true,
    preserveQrSharpness: true,
    preserveTransparency: false,
  },
  {
    id: "thank-you-bg",
    label: "Thank You — Ảnh cưới làm nền",
    group: "thank-you",
    width: 1920,
    height: 1200,
    optional: false,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-couple",
    label: "Background Couple — Desktop",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-couple-mobile",
    label: "Background Couple — Mobile",
    group: "backgrounds",
    width: 1080,
    height: 1920,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "couple-tape",
    label: "Giới thiệu — Băng dán giấy",
    group: "couple",
    width: 600,
    height: 220,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: true,
  },
  {
    id: "couple-quill",
    label: "Giới thiệu — Bút lông vũ",
    group: "couple",
    width: 1536,
    height: 1024,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: true,
  },
  {
    id: "bg-story",
    label: "Hành trình tình yêu — Nền máy tính",
    group: "story",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-story-mobile",
    label: "Hành trình tình yêu — Nền điện thoại",
    group: "story",
    width: 1080,
    height: 1920,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-save-the-date",
    label: "Background — Save the Date",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-wedding-day",
    label: "Background — Ngày chung đôi",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-album",
    label: "Album background — Desktop",
    group: "album-background",
    width: 1672,
    height: 941,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-album-mobile",
    label: "Album background — Mobile",
    group: "album-background",
    width: 1080,
    height: 1350,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-rsvp",
    label: "Background — RSVP",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-wishes",
    label: "Background — Gửi lời chúc",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
  {
    id: "bg-gift",
    label: "Background — Mừng cưới",
    group: "backgrounds",
    width: 1920,
    height: 1080,
    optional: true,
    preserveQrSharpness: false,
    preserveTransparency: false,
  },
] as const;

export type ImageSlotId = (typeof imageSlots)[number]["id"];
export type ImageSlot = (typeof imageSlots)[number];

export const retroSlotIds = [
  "retro-1",
  "retro-2",
  "retro-3",
  "retro-4",
] as const;
export type RetroSlotId = (typeof retroSlotIds)[number];

export const storyLeftSlotIds = [
  "story-1",
  "story-left-2",
  "story-left-3",
] as const;
export type StoryLeftSlotId = (typeof storyLeftSlotIds)[number];

export const storyRightSlotIds = [
  "story-2",
  "story-right-2",
  "story-right-3",
] as const;
export type StoryRightSlotId = (typeof storyRightSlotIds)[number];

export const supportedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
export type SupportedImageType = (typeof supportedImageTypes)[number];

const imageFilenameBySlot: Partial<Record<ImageSlotId, string>> = {
  "opening-background": "wedding-background",
  "opening-envelope": "wedding-envelope",
  "opening-wax-seal": "wedding-wax-seal",
  "bg-hero-desktop": "hero-background-desktop",
  "bg-hero-mobile": "hero-background-mobile",
};

export function normalizeImageMimeType(
  contentType: string,
  fileName = "",
): string {
  const normalized = contentType.trim().toLowerCase();
  if (normalized === "image/jpg") return "image/jpeg";
  if (normalized) return normalized;

  const lowerName = fileName.trim().toLowerCase();
  if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  if (lowerName.endsWith(".png")) return "image/png";
  if (lowerName.endsWith(".webp")) return "image/webp";
  if (lowerName.endsWith(".avif")) return "image/avif";
  return "";
}

export function isHighResBackgroundSlot(slotId: ImageSlotId): boolean {
  return slotId === "bg-hero-desktop" || slotId === "bg-hero-mobile" || slotId === "bg-album" || slotId === "bg-album-mobile";
}

export function isSupportedImageType(
  contentType: string,
): contentType is SupportedImageType {
  return supportedImageTypes.some(
    (supportedType) => supportedType === contentType,
  );
}

export function getImageSlot(id: string): ImageSlot | undefined {
  return imageSlots.find((slot) => slot.id === id);
}

export function getImageBlobPrefix(slotId: ImageSlotId): string {
  return `wedding/${slotId}/`;
}

export function getImageBlobPath(
  slotId: ImageSlotId,
  contentType: (typeof supportedImageTypes)[number],
): string {
  const extensionByType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };
  const filename = imageFilenameBySlot[slotId] ?? "image";
  return `${getImageBlobPrefix(slotId)}${filename}.${extensionByType[contentType]}`;
}

export function getPreferredUploadContentType(
  slot: Pick<ImageSlot, "preserveQrSharpness" | "preserveTransparency">,
): "image/png" | "image/webp" {
  return slot.preserveQrSharpness || slot.preserveTransparency
    ? "image/png"
    : "image/webp";
}
