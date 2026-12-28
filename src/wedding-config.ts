import {
  albumSlotIds,
  getImageSlot,
  imageSlots,
  memorySlots,
  retroSlotIds,
  storyLeftSlotIds,
  storyRightSlotIds,
  type AlbumSlotId,
  type ImageSlotId,
  type RetroSlotId,
  type StoryLeftSlotId,
  type StoryRightSlotId
} from "./image-slots.js";

export type GiftAccountConfig = {
  holderName: string;
  bankName: string;
  accountNumber: string;
};

export type WeddingGiftConfig = {
  groom: GiftAccountConfig;
  bride: GiftAccountConfig;
};

export const DEFAULT_STORY = {
  title: "Hành trình tình yêu",
  finalMessage: "Chúng mình về chung một nhà.",
  desktopArea: { center: 50.5, top: 21.4, width: 82.5, height: 64.5 },
  mobileArea: { center: 50, top: 13, width: 90, height: 77 },
  scrollText: "Cùng chúng mình đón chờ ngày đặc biệt nhé!",
  milestones: [
    {
      heading: "Gặp gỡ",
      description: "Từ hai người xa lạ, chúng mình gặp nhau."
    },
    {
      heading: "Đồng hành",
      description:
        "Cùng nhau đi qua những ngày bình dị, chia sẻ niềm vui, nỗi buồn và trưởng thành hơn."
    },
    {
      heading: "Kỷ niệm",
      description:
        "Gom nhặt từng khoảnh khắc nhỏ thành những kỷ niệm thật đẹp bên nhau."
    },
    {
      heading: "Và hôm nay",
      description:
        "Chúng mình chọn cùng nhau viết tiếp câu chuyện ấy, với một danh xưng mới – gia đình."
    }
  ].map((item) => ({ ...item, x: 50, y: 50, cover: false }))
};

// Keep edited copy when reading a manifest from the earlier book layout.
const bookDefaults = [
  {
    heading: "Gặp gỡ",
    description:
      "Giữa hàng triệu người trên thế giới, thật may mắn khi chúng mình tìm thấy nhau."
  },
  {
    heading: "Yêu thương",
    description:
      "Từ những quan tâm nhỏ bé, chúng mình dần trở thành một phần không thể thiếu trong cuộc sống của nhau."
  },
  {
    heading: "Đồng hành",
    description:
      "Cùng nhau đi qua những ngày bình dị, gom góp từng khoảnh khắc nhỏ thành những kỷ niệm thật đẹp."
  },
  {
    heading: "Và hôm nay...",
    description:
      "Cùng nhau viết tiếp câu chuyện tình yêu ấy, với một danh xưng mới – gia đình."
  }
];

export type StoryConfig = typeof DEFAULT_STORY;

export function normalizeStory(value: unknown): StoryConfig {
  const data = value as Partial<StoryConfig> | null;
  const position = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.min(100, Math.max(0, v))
      : 50;
  const area = (key: "desktopArea" | "mobileArea") => {
    const values = data?.[key];
    const clamp = (
      field: keyof StoryConfig["desktopArea"],
      min: number,
      max: number
    ) => {
      const value = values?.[field];
      return typeof value === "number" && Number.isFinite(value)
        ? Math.max(min, Math.min(max, value))
        : DEFAULT_STORY[key][field];
    };
    const center = clamp("center", 42, 58);
    const top = clamp("top", 10, 30);
    return {
      center,
      top,
      width: Math.min(
        clamp("width", 65, 100),
        2 * Math.min(center, 100 - center)
      ),
      height: Math.min(clamp("height", 52, 85), 94 - top)
    };
  };
  return {
    desktopArea: area("desktopArea"),
    mobileArea: area("mobileArea"),
    title: sanitizeText(data?.title, 60) || DEFAULT_STORY.title,
    finalMessage:
      sanitizeText(data?.finalMessage, 90) || DEFAULT_STORY.finalMessage,
    scrollText: sanitizeText(data?.scrollText, 120) || DEFAULT_STORY.scrollText,
    milestones: DEFAULT_STORY.milestones.map((fallback, i) => {
      const item = data?.milestones?.[i];
      const legacy = data?.finalMessage !== undefined;
      const heading = sanitizeText(item?.heading, 40);
      const description = sanitizeText(item?.description, 180);
      return {
        heading:
          legacy && heading === bookDefaults[i].heading
            ? fallback.heading
            : heading || fallback.heading,
        description:
          legacy && description === bookDefaults[i].description
            ? fallback.description
            : description || fallback.description,
        cover: item?.cover === true,
        x: position(item?.x),
        y: position(item?.y)
      };
    })
  };
}

export const storyFallbacks = [
  "/images/wedding-hero.webp",
  "/images/wedding-staircase.webp",
  "/images/wedding-welcome-original.png",
  "/images/wedding-hero.webp"
];

export function storyPhotos(
  images: WeddingConfig["images"],
  left: StoryLeftSlotId[],
  right: StoryRightSlotId[]
) {
  // Interleave the two old stacks, preserving each side's admin ordering.
  const legacy = left
    .flatMap((id, i) => [images[id], images[right[i]]])
    .filter(Boolean);
  return memorySlots.map(
    ({ id }, i) => images[id] || legacy[i] || storyFallbacks[i]
  );
}

export type AlbumConfig = {
  title: string;
  subtitle: string;
  instruction: string;
};

export const DEFAULT_ALBUM: AlbumConfig = {
  title: "Những ngày thương nhớ",
  subtitle: "Một vài khung hình nhỏ, lưu lại những điều thật to.",
  instruction: "Lật trang để xem ảnh tiếp"
};

export function normalizeAlbumConfig(value: unknown): AlbumConfig {
  const data =
    value && typeof value === "object" ? (value as Partial<AlbumConfig>) : null;
  return {
    title: sanitizeText(data?.title, 80) || DEFAULT_ALBUM.title,
    subtitle: sanitizeText(data?.subtitle, 160) || DEFAULT_ALBUM.subtitle,
    instruction:
      sanitizeText(data?.instruction, 100) || DEFAULT_ALBUM.instruction
  };
}

export type WeddingConfig = {
  images: Partial<Record<ImageSlotId, string>>;
  heroBackgroundDesktop: string;
  heroBackgroundMobile: string;
  retroOrder: RetroSlotId[];
  story: StoryConfig;
  storyLeftOrder: StoryLeftSlotId[];
  storyRightOrder: StoryRightSlotId[];
  album: AlbumConfig;
  albumOrder: AlbumSlotId[];
  gift: WeddingGiftConfig;
};

export const WEDDING_CONFIG_PATH = "wedding/config.json";

export const DEFAULT_WEDDING_GIFT: WeddingGiftConfig = {
  groom: {
    holderName: "Lý Hùng Anh",
    bankName: "",
    accountNumber: ""
  },
  bride: {
    holderName: "Thái Thị Mỹ Xinh",
    bankName: "",
    accountNumber: ""
  }
};

export function createDefaultWeddingConfig(): WeddingConfig {
  return {
    images: {},
    heroBackgroundDesktop: "",
    heroBackgroundMobile: "",
    retroOrder: [...retroSlotIds],
    story: normalizeStory(null),
    storyLeftOrder: [...storyLeftSlotIds],
    storyRightOrder: [...storyRightSlotIds],
    album: normalizeAlbumConfig(null),
    albumOrder: [...albumSlotIds],
    gift: {
      groom: { ...DEFAULT_WEDDING_GIFT.groom },
      bride: { ...DEFAULT_WEDDING_GIFT.bride }
    }
  };
}

export function normalizeHttpsUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.startsWith("https://") ? trimmed : "";
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function normalizeSlotOrder<T extends string>(
  value: unknown,
  allowed: readonly T[]
): T[] {
  const valid = new Set<string>(allowed);
  const result: T[] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      if (
        typeof item === "string" &&
        valid.has(item) &&
        !result.includes(item as T)
      ) {
        result.push(item as T);
      }
    }
  }
  for (const id of allowed) {
    if (!result.includes(id)) result.push(id);
  }
  return result;
}

export function normalizeRetroOrder(value: unknown): RetroSlotId[] {
  return normalizeSlotOrder(value, retroSlotIds);
}

export function normalizeStoryLeftOrder(value: unknown): StoryLeftSlotId[] {
  return normalizeSlotOrder(value, storyLeftSlotIds);
}

export function normalizeStoryRightOrder(value: unknown): StoryRightSlotId[] {
  return normalizeSlotOrder(value, storyRightSlotIds);
}

export function normalizeAlbumOrder(value: unknown): AlbumSlotId[] {
  const raw = Array.isArray(value) ? value : [];
  const mapped = raw.flatMap((item): AlbumSlotId[] => {
    if (typeof item !== "string") return [];
    if ((albumSlotIds as readonly string[]).includes(item)) return [item as AlbumSlotId];
    const legacyMatch = /^gallery-(\d+)$/.exec(item);
    if (!legacyMatch) return [];
    const spreadIndex = Math.ceil(Number(legacyMatch[1]) / 2) - 1;
    const spreadId = albumSlotIds[spreadIndex];
    return spreadId ? [spreadId] : [];
  });
  return normalizeSlotOrder(mapped, albumSlotIds);
}

export function normalizeGiftConfig(value: unknown): WeddingGiftConfig {
  if (!value || typeof value !== "object") {
    return {
      groom: { ...DEFAULT_WEDDING_GIFT.groom },
      bride: { ...DEFAULT_WEDDING_GIFT.bride }
    };
  }
  const source = value as {
    groom?: Partial<GiftAccountConfig>;
    bride?: Partial<GiftAccountConfig>;
  };
  return {
    groom: {
      holderName:
        sanitizeText(source.groom?.holderName, 100) ||
        DEFAULT_WEDDING_GIFT.groom.holderName,
      bankName: sanitizeText(source.groom?.bankName, 100),
      accountNumber: sanitizeText(source.groom?.accountNumber, 40)
    },
    bride: {
      holderName:
        sanitizeText(source.bride?.holderName, 100) ||
        DEFAULT_WEDDING_GIFT.bride.holderName,
      bankName: sanitizeText(source.bride?.bankName, 100),
      accountNumber: sanitizeText(source.bride?.accountNumber, 40)
    }
  };
}

export function normalizeImageMap(
  value: unknown
): Partial<Record<ImageSlotId, string>> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  const normalized: Partial<Record<ImageSlotId, string>> = {};
  for (const slot of imageSlots) {
    const url = source[slot.id];
    if (typeof url === "string" && url.startsWith("https://")) {
      normalized[slot.id] = url;
    }
  }
  return normalized;
}

export function isValidImageSlotId(value: unknown): value is ImageSlotId {
  return typeof value === "string" && Boolean(getImageSlot(value));
}
