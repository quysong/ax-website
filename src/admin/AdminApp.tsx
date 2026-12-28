import { useEffect, useRef, useState, type FormEvent } from "react";
import { styled } from "styled-components";
import { upload } from "@vercel/blob/client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  LogOut,
  Music2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  albumSlotIds,
  getImageBlobPath,
  getPreferredUploadContentType,
  isHighResBackgroundSlot,
  isSupportedImageType,
  normalizeImageMimeType,
  retroSlotIds,
  storyLeftSlotIds,
  memorySlots,
  storyRightSlotIds,
  type AlbumSlotId,
  type ImageSlotGroup,
  type ImageSlotId,
  type RetroSlotId,
  type StoryLeftSlotId,
  type StoryRightSlotId,
} from "../image-slots";
import {
  DEFAULT_WEDDING_GIFT,
  normalizeStory,
  storyPhotos,
  normalizeAlbumConfig,
  type StoryConfig,
  normalizeAlbumOrder,
  normalizeGiftConfig,
  normalizeRetroOrder,
  normalizeStoryLeftOrder,
  normalizeStoryRightOrder,
  type WeddingGiftConfig,
  type AlbumConfig,
} from "../wedding-config";
import { optimizeImageForBlob } from "./image-processing";

type ManagedSlot = {
  id: ImageSlotId;
  label: string;
  group: ImageSlotGroup;
  width: number;
  height: number;
  optional: boolean;
  preserveQrSharpness: boolean;
  preserveTransparency: boolean;
  previewUrl: string;
};

type ManagedMusicTrack = {
  pathname: string;
  url: string;
  title: string;
  enabled: boolean;
};

type OrderListKey =
  | "retroOrder"
  | "albumOrder";

type AdminResponse = {
  error?: string;
  slots?: ManagedSlot[];
  heroBackgroundDesktop?: string;
  heroBackgroundMobile?: string;
  retroOrder?: RetroSlotId[];
  story?: StoryConfig;
  storyLeftOrder?: StoryLeftSlotId[];
  storyRightOrder?: StoryRightSlotId[];
  albumOrder?: AlbumSlotId[];
  album?: AlbumConfig;
  gift?: WeddingGiftConfig;
  musicTracks?: ManagedMusicTrack[];
  savedSlot?: { id: ImageSlotId; previewUrl: string };
  removedSlotId?: ImageSlotId;
};

const SLOT_SECTIONS: {
  id: string;
  title: string;
  description: string;
  groups: ImageSlotGroup[];
  orderKey?: OrderListKey;
}[] = [
  {
    id: "opening",
    title: "00 — Mở thiệp (Opening)",
    description:
      "Các tài nguyên của màn mở phong bì (nền hoa, phong bì, con dấu AX và ảnh bên trong phong bì).",
    groups: ["opening"],
  },
  {
    id: "retro",
    title: "01 — Hero Section (Hero Background & Cụm ảnh Polaroid)",
    description:
      "Quản lý ảnh nền Hero riêng cho Desktop và Mobile (hỗ trợ PNG, JPG, JPEG, WebP đến 4K) cùng cụm ảnh cưới Polaroid xếp lớp bên phải (ảnh #1 hiển thị phía trước).",
    groups: ["retro"],
    orderKey: "retroOrder",
  },
  {
    id: "couple",
    title: "02 — Giới thiệu cô dâu chú rể",
    description:
      "Quản lý hai ảnh chân dung, background Desktop/Mobile, băng dán và bút lông vũ của section giới thiệu.",
    groups: ["couple"],
  },
  {
    id: "story",
    title: "03 — Hành trình tình yêu",
    description: "Tải ảnh riêng cho từng dấu mốc. Nếu chưa có ảnh mới, thiệp dùng ảnh cũ hoặc ảnh mặc định. Nền điện thoại mặc định dùng chung nền máy tính.",
    groups: ["story"],
  },
  {
    id: "save-the-date",
    title: "04 — Save the Date",
    description: "Ảnh cưới khung vòm lớn hiển thị bên trái của section Save the Date.",
    groups: ["save-the-date"],
  },
  {
    id: "album",
    title: "05 — Những ngày thương nhớ",
    description:
      "Tải tối đa 10 ảnh thiết kế trọn một spread hai trang. Album tự chia ảnh trái/phải, giữ phối cảnh trang giấy và hỗ trợ sắp xếp; ảnh page riêng từ cấu hình cũ vẫn được hiển thị.",
    groups: ["album", "album-background"],
    orderKey: "albumOrder",
  },
  {
    id: "gift",
    title: "09–10 — Mừng cưới & Mã QR riêng",
    description:
      "Hình hộp quà và hai mã QR riêng cho chú rể, cô dâu. Ảnh QR được lưu PNG sắc nét, giữ nguyên tỷ lệ vuông không cắt xén.",
    groups: ["gift"],
  },
  {
    id: "thank-you",
    title: "11 — Thank You",
    description:
      "Ảnh cưới toàn khung làm nền cho phần Thank You ở cuối thiệp (ưu tiên bố cục hai bạn lệch trái để chữ nằm vào vùng thoáng bên phải).",
    groups: ["thank-you"],
  },
  {
    id: "backgrounds",
    title: "Background ánh sáng theo section khác (tùy chọn)",
    description:
      "Tất cả các ô dưới đây đều tùy chọn (Hero Background được quản lý riêng tại mục 01 — Hero Section). Khi chưa tải ảnh, mỗi section dùng nền hiện có / fallback dễ đọc.",
    groups: ["backgrounds"],
  },
];

const Shell = styled.main`
  min-height: 100vh;
  padding: 48px max(20px, calc((100vw - 1100px) / 2));
  background: #f8eee8;
  @media (max-width: 600px) {
    padding: 28px 16px 40px;
  }
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 36px;
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #806a63;
    text-decoration: none;
    font-size: 14px;
  }
  @media (max-width: 600px) {
    margin-bottom: 26px;
  }
`;

const Title = styled.h1`
  margin: 0;
  color: #715a55;
  font:
    500 clamp(34px, 6.5vw, 54px) / 1.05 "Cormorant Garamond",
    serif;
`;

const Intro = styled.p`
  max-width: 740px;
  margin: 14px 0 30px;
  color: #806a63;
  font-size: 15px;
  line-height: 1.75;
`;

const LoginCard = styled.form`
  max-width: 440px;
  padding: 28px;
  border: 1px solid #e9d8d1;
  background: #fffaf5;
  label {
    display: block;
    margin-bottom: 8px;
    color: #715a55;
    font-size: 14px;
  }
  input {
    width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid #dfcbc4;
    border-radius: 4px;
    background: white;
    color: #65514d;
    font: inherit;
    font-size: 15px;
  }
  .password-field {
    position: relative;
  }
  .password-field input {
    padding-right: 48px;
  }
  .password-visibility {
    position: absolute;
    top: 50%;
    right: 12px;
    display: grid;
    place-items: center;
    padding: 6px;
    border: 0;
    background: transparent;
    color: #806a63;
    cursor: pointer;
    transform: translateY(-50%);
  }
`;

const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  margin-top: 14px;
  padding: 9px 18px;
  border: 0;
  border-radius: 99px;
  background: #8c2232;
  color: white;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  margin-top: 14px;
  padding: 9px 14px;
  border: 1px solid #d9bfc0;
  border-radius: 99px;
  background: transparent;
  color: #8c2232;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Message = styled.p<{ $error?: boolean }>`
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid ${({ $error }) => ($error ? "#e5b3b8" : "#dfd0c8")};
  background: ${({ $error }) => ($error ? "#fff2f3" : "#fffaf5")};
  color: ${({ $error }) => ($error ? "#a32234" : "#6c554f")};
  font-size: 14px;
  line-height: 1.6;
  margin: 20px 0;
`;

const GroupSection = styled.section`
  margin-top: 44px;
  padding-top: 28px;
  border-top: 1px solid #e6d4cb;

  &:first-of-type {
    margin-top: 12px;
    padding-top: 0;
    border-top: 0;
  }

  > h2 {
    margin: 0;
    color: #7c1826;
    font:
      500 clamp(26px, 3.6vw, 34px) / 1.15 "Cormorant Garamond",
      serif;
  }

  > p {
    max-width: 780px;
    margin: 8px 0 20px;
    color: #7d645d;
    font-size: 14px;
    line-height: 1.65;
  }

  .hero-subsection {
    margin-bottom: 28px;
    padding: 20px;
    border: 1px solid #ead8d0;
    border-radius: 12px;
    background: #fdf6f0;
  }

  .hero-subsection-head {
    margin-bottom: 16px;
  }

  .hero-subsection-head h3,
  .hero-photos-heading {
    margin: 0;
    color: #7c1826;
    font:
      600 clamp(21px, 2.5vw, 26px) / 1.2 "Cormorant Garamond",
      serif;
  }

  .hero-subsection-head p {
    max-width: 760px;
    margin: 6px 0 0;
    color: #7d645d;
    font-size: 13.5px;
    line-height: 1.6;
  }

  .hero-photos-heading {
    margin: 0 0 14px;
  }
`;

const SlotGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 20px;
`;

const SlotCard = styled.article`
  overflow: hidden;
  border: 1px solid #e9d8d1;
  border-radius: 10px;
  background: #fffaf5;
  display: flex;
  flex-direction: column;

  .preview {
    display: grid;
    place-items: center;
    position: relative;
    overflow: hidden;
    background: linear-gradient(140deg, #eadbd2, #f8eee8);
    color: #927c75;
    font-size: 14px;
    transition: box-shadow 160ms ease, background 160ms ease;
    max-height: 290px;
  }

  .preview.contain-preview {
    background: #ffffff;
    padding: 12px;
  }

  .preview.dragging {
    background: #f2dfda;
    box-shadow: inset 0 0 0 3px #8c2232;
  }

  .drop-hint {
    display: none;
    position: absolute;
    inset: 12px;
    z-index: 2;
    place-items: center;
    border: 1px dashed #8c2232;
    border-radius: 8px;
    background: #fffaf5e8;
    color: #715a55;
    font-size: 14px;
    font-weight: 600;
    pointer-events: none;
  }

  .preview.dragging .drop-hint {
    display: grid;
  }

  .preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }

  .preview.contain-preview img {
    object-fit: contain;
  }

  .content {
    padding: 16px 18px 18px;
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  h3 {
    margin: 0;
    color: #6b242c;
    font:
      600 22px / 1.15 "Cormorant Garamond",
      serif;
  }

  .order-badge {
    flex: none;
    padding: 2px 9px;
    border-radius: 99px;
    background: #f5e2e4;
    color: #8c2232;
    font-size: 12px;
    font-weight: 600;
  }

  .status-badge {
    flex: none;
    padding: 3px 10px;
    border-radius: 99px;
    background: #efe5de;
    color: #765c55;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-badge.active {
    background: #f5e2e4;
    color: #8c2232;
  }

  code {
    display: block;
    overflow-wrap: anywhere;
    margin-top: 6px;
    color: #927c75;
    font-size: 12px;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .guidance {
    margin: 10px 0 0;
    color: #806a63;
    font-size: 13px;
    line-height: 1.55;
  }

  .card-actions {
    margin-top: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .order-controls {
    display: inline-flex;
    gap: 6px;
    margin-top: 14px;
  }

  .icon-btn {
    display: grid;
    place-items: center;
    width: 38px;
    height: 42px;
    border: 1px solid #dfcbc4;
    border-radius: 8px;
    background: #ffffff;
    color: #7c1826;
    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }
`;

const StoryFields = styled.div`
  display: grid;
  gap: 12px;
  margin: 14px 0;
  label { display: grid; gap: 5px; font-size: 14px; }
  input, textarea, select {
    width: 100%;
    min-width: 0;
    padding: 8px;
    color: inherit;
    background: white;
    border: 1px solid #e9d8d1;
    border-radius: 6px;
    accent-color: #7c1826;
  }
  input[type="range"] { padding: 0; }
  textarea { resize: vertical; }
`;

const GiftInfoPanel = styled.form`
  margin-top: 22px;
  padding: 22px;
  border: 1px solid #e9d8d1;
  border-radius: 10px;
  background: #fffaf5;

  h3 {
    margin: 0 0 8px;
    color: #7c1826;
    font:
      600 25px / 1.2 "Cormorant Garamond",
      serif;
  }

  .gift-help {
    margin: 0 0 18px;
    color: #806a63;
    font-size: 13px;
    line-height: 1.6;
  }

  .gift-cols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  fieldset {
    margin: 0;
    padding: 16px;
    border: 1px solid #ecdcd5;
    border-radius: 8px;
    background: #ffffff;
    display: grid;
    gap: 12px;
  }

  legend {
    padding: 0 8px;
    color: #7c1826;
    font-size: 14px;
    font-weight: 600;
  }

  label {
    display: grid;
    gap: 6px;
    color: #715a55;
    font-size: 13px;
  }

  input {
    width: 100%;
    min-height: 42px;
    padding: 8px 12px;
    border: 1px solid #dfcbc4;
    border-radius: 6px;
    background: #fffdf9;
    color: #5c433e;
    font-size: 14px;
  }

  @media (max-width: 720px) {
    .gift-cols {
      grid-template-columns: 1fr;
    }
  }
`;

const MusicPanel = styled.div`
  margin-top: 18px;
  padding: 22px;
  border: 1px solid #e9d8d1;
  border-radius: 10px;
  background: #fffaf5;
  .upload-form {
    display: grid;
    grid-template-columns: minmax(160px, 1fr) minmax(180px, 1fr) auto;
    align-items: end;
    gap: 12px;
  }
  label {
    display: grid;
    gap: 7px;
    color: #715a55;
    font-size: 14px;
  }
  input[type="text"],
  input[type="file"] {
    width: 100%;
    min-height: 44px;
    padding: 9px;
    border: 1px solid #dfcbc4;
    background: white;
    color: #65514d;
    font: inherit;
    font-size: 14px;
  }
  input[type="checkbox"] {
    width: 20px;
    height: 20px;
    accent-color: #8c2232;
  }
  .track-list {
    display: grid;
    gap: 10px;
    margin-top: 22px;
  }
  .track {
    display: grid;
    grid-template-columns: minmax(120px, 1fr) auto auto auto auto;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid #f0e2dc;
  }
  .track > button {
    margin-top: 0;
  }
  .move-controls {
    display: flex;
    gap: 5px;
  }
  .move-controls button {
    display: grid;
    place-items: center;
    width: 38px;
    height: 40px;
    border: 1px solid #e8d8d1;
    background: #fffdf9;
    color: #806a63;
  }
  .move-controls button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .enabled {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
  }
  .delete {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid #e8d8d1;
    background: transparent;
    color: #a55359;
  }
  .empty {
    margin: 14px 0 0;
    color: #927c75;
    font-size: 14px;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (max-width: 720px) {
    padding: 16px;
    .upload-form {
      grid-template-columns: 1fr;
    }
    .track {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .track label:first-child {
      grid-column: 1 / -1;
    }
  }
`;

function AdminApp() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [slots, setSlots] = useState<ManagedSlot[]>([]);
  const [retroOrder, setRetroOrder] = useState<RetroSlotId[]>([
    ...retroSlotIds,
  ]);
  const [story, setStory] = useState(() => normalizeStory(null));
  const [storyLeftOrder, setStoryLeftOrder] = useState<StoryLeftSlotId[]>([
    ...storyLeftSlotIds,
  ]);
  const [storyRightOrder, setStoryRightOrder] = useState<StoryRightSlotId[]>([
    ...storyRightSlotIds,
  ]);
  const [albumOrder, setAlbumOrder] = useState<AlbumSlotId[]>([
    ...albumSlotIds,
  ]);
  const [album, setAlbum] = useState<AlbumConfig>(() => normalizeAlbumConfig(null));
  const [gift, setGift] = useState<WeddingGiftConfig>(DEFAULT_WEDDING_GIFT);
  const [musicTracks, setMusicTracks] = useState<ManagedMusicTrack[]>([]);
  const [musicTitle, setMusicTitle] = useState("");
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busySlotId, setBusySlotId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [busyConfig, setBusyConfig] = useState(false);
  const [busyMusic, setBusyMusic] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [previewOverrides, setPreviewOverrides] = useState<
    Record<string, string>
  >({});
  const [draggingSlotId, setDraggingSlotId] = useState<string | null>(null);
  const previewUrls = useRef(new Map<string, string>());

  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    },
    [],
  );

  function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
    return password
      ? { Authorization: `Bearer ${password}`, ...extra }
      : extra;
  }

  async function readResponse(response: Response): Promise<AdminResponse> {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      const isLocal = ["localhost", "127.0.0.1", "::1"].includes(
        window.location.hostname,
      );
      const guidance = isLocal
        ? "Ở local, hãy chạy `npx vercel dev`."
        : "Trên Vercel, hãy kiểm tra Runtime Logs của function `/api/admin`.";
      throw new Error(
        `API quản trị trả phản hồi không phải JSON (HTTP ${response.status}). ${guidance}`,
      );
    }

    let result: AdminResponse;
    try {
      result = (await response.json()) as AdminResponse;
    } catch {
      throw new Error("API quản trị trả về dữ liệu không hợp lệ.");
    }
    if (!response.ok) {
      throw new Error(result.error ?? "Yêu cầu chưa thực hiện được.");
    }
    return result;
  }

  function applyAdminData(result: AdminResponse) {
    setSlots(result.slots ?? []);
    setRetroOrder(normalizeRetroOrder(result.retroOrder));
    setStory(normalizeStory(result.story));
    setStoryLeftOrder(normalizeStoryLeftOrder(result.storyLeftOrder));
    setStoryRightOrder(normalizeStoryRightOrder(result.storyRightOrder));
    setAlbumOrder(normalizeAlbumOrder(result.albumOrder));
    setAlbum(normalizeAlbumConfig(result.album));
    setGift(normalizeGiftConfig(result.gift));
    setMusicTracks(result.musicTracks ?? []);
  }

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const sessionResponse = await fetch("/api/admin-session", {
          cache: "no-store",
        });
        if (!sessionResponse.ok) {
          if (/\/admin\/home\/?$/.test(window.location.pathname)) {
            window.history.replaceState(null, "", "/admin");
          }
          return;
        }

        if (!active) return;
        setAuthenticated(true);
        if (!/\/admin\/home\/?$/.test(window.location.pathname)) {
          window.history.replaceState(null, "", "/admin/home");
        }

        const response = await fetch("/api/admin", { cache: "no-store" });
        const result = await readResponse(response);
        if (active) applyAdminData(result);
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Không thể tải dữ liệu quản trị.",
          );
          setMessageIsError(true);
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setMessageIsError(false);

    try {
      const sessionResponse = await fetch("/api/admin-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      await readResponse(sessionResponse);
      const response = await fetch("/api/admin", { cache: "no-store" });
      const result = await readResponse(response);
      applyAdminData(result);
      setAuthenticated(true);
      setPassword("");
      window.history.replaceState(null, "", "/admin/home");
      setMessage("Đã kết nối với Vercel Blob.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể kết nối quản trị.",
      );
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(slot: ManagedSlot, file: File) {
    const normalizedType = normalizeImageMimeType(file.type, file.name);
    if (!isSupportedImageType(normalizedType)) {
      setMessageIsError(true);
      setMessage("Vui lòng chọn ảnh PNG, JPG, JPEG, WebP hoặc AVIF.");
      return;
    }
    if (file.size > 45 * 1024 * 1024) {
      setMessageIsError(true);
      setMessage("Ảnh gốc cần nhỏ hơn 45 MB trước khi tối ưu và tải lên.");
      return;
    }

    setBusySlotId(slot.id);
    setUploadProgress(0);
    setMessage("");
    setMessageIsError(false);
    let previewUrl = "";

    try {
      previewUrl = URL.createObjectURL(file);
      await new Promise<void>((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
          if (image.naturalWidth === 0 || image.naturalHeight === 0) {
            reject(new Error("Tệp hình ảnh không hợp lệ."));
            return;
          }
          resolve();
        };
        image.onerror = () => reject(new Error("Không thể đọc tệp hình ảnh."));
        image.src = previewUrl;
      });

      const previousPreviewUrl = previewUrls.current.get(slot.id);
      if (previousPreviewUrl) URL.revokeObjectURL(previousPreviewUrl);
      previewUrls.current.set(slot.id, previewUrl);
      setPreviewOverrides((current) => ({ ...current, [slot.id]: previewUrl }));

      const optimizedFile = await optimizeImageForBlob(
        previewUrl,
        slot.width,
        slot.height,
        slot.id === "opening-wax-seal",
        slot.preserveQrSharpness,
        isHighResBackgroundSlot(slot.id),
        slot.preserveTransparency,
      );
      if (optimizedFile.size > 20 * 1024 * 1024) {
        throw new Error("Ảnh sau khi tối ưu cần nhỏ hơn 20 MB.");
      }

      const targetContentType = getPreferredUploadContentType(slot);
      const blob = await upload(
        getImageBlobPath(slot.id, targetContentType),
        optimizedFile,
        {
          access: "public",
          contentType: targetContentType,
          handleUploadUrl: "/api/admin",
          headers: authHeaders(),
          clientPayload: JSON.stringify({ kind: "image", slotId: slot.id }),
          multipart: true,
          onUploadProgress: ({ percentage }) => {
            setUploadProgress(Math.max(0, Math.min(100, Math.round(percentage))));
          },
        },
      );
      if (!blob.url.startsWith("https://") || !blob.pathname) {
        throw new Error("Vercel Blob trả về thông tin ảnh không hợp lệ.");
      }

      // Persist durably into wedding/config.json and clean up previous blobs for this slot.
      const saveResponse = await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          imageSlot: {
            slotId: slot.id,
            url: blob.url,
            pathname: blob.pathname,
          },
        }),
      });
      await readResponse(saveResponse);

      setSlots((current) =>
        current.map((item) =>
          item.id === slot.id ? { ...item, previewUrl: blob.url } : item,
        ),
      );
      URL.revokeObjectURL(previewUrl);
      previewUrls.current.delete(slot.id);
      setPreviewOverrides((current) => {
        const next = { ...current };
        delete next[slot.id];
        return next;
      });

      const deployNote = slot.id.startsWith("opening-")
        ? " Bản prerender sẽ dùng ảnh mới sau lần deploy tiếp theo."
        : "";
      setMessage(
        slot.id === "opening-wax-seal"
          ? `Đã cập nhật "${slot.label}" và tách nền ảnh.${deployNote}`
          : `Đã lưu ảnh mới cho "${slot.label}".${deployNote}`,
      );
      setUploadProgress(100);
    } catch (error) {
      // Revert temporary preview on failure so the previously saved image stays displayed.
      const activePreview = previewUrls.current.get(slot.id);
      if (activePreview) {
        URL.revokeObjectURL(activePreview);
        previewUrls.current.delete(slot.id);
      } else if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewOverrides((current) => {
        const next = { ...current };
        delete next[slot.id];
        return next;
      });
      setMessage(
        error instanceof Error
          ? `${error.message} Ảnh hiện tại vẫn được giữ nguyên.`
          : "Không thể tải ảnh lên. Ảnh hiện tại vẫn được giữ nguyên.",
      );
      setMessageIsError(true);
    } finally {
      setBusySlotId(null);
      window.setTimeout(() => setUploadProgress(0), 500);
    }
  }

  async function removeOptionalImage(slot: ManagedSlot) {
    if (!slot.optional || !slot.previewUrl) return;
    if (!window.confirm(`Xóa ảnh đang lưu của "${slot.label}"?`)) return;

    setBusySlotId(slot.id);
    setMessage("");
    setMessageIsError(false);

    try {
      const response = await fetch("/api/admin", {
        method: "DELETE",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ slotId: slot.id }),
      });
      await readResponse(response);
      setSlots((current) =>
        current.map((item) =>
          item.id === slot.id ? { ...item, previewUrl: "" } : item,
        ),
      );
      setMessage(`Đã xóa ảnh của "${slot.label}".`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể xóa ảnh đã chọn.",
      );
      setMessageIsError(true);
    } finally {
      setBusySlotId(null);
    }
  }

  function getOrderList(orderKey: OrderListKey): ImageSlotId[] {
    switch (orderKey) {
      case "retroOrder":
        return retroOrder;
      case "albumOrder":
        return albumOrder;
    }
  }

  function setOrderList(orderKey: OrderListKey, nextOrder: ImageSlotId[]) {
    switch (orderKey) {
      case "retroOrder":
        setRetroOrder(normalizeRetroOrder(nextOrder));
        break;
      case "albumOrder":
        setAlbumOrder(normalizeAlbumOrder(nextOrder));
        break;
    }
  }

  async function moveOrderedSlot(
    orderKey: OrderListKey,
    index: number,
    direction: number,
  ) {
    const currentOrder = getOrderList(orderKey);
    const destination = index + direction;
    if (destination < 0 || destination >= currentOrder.length || busyConfig) {
      return;
    }

    const previousOrder = [...currentOrder];
    const nextOrder = [...currentOrder];
    [nextOrder[index], nextOrder[destination]] = [
      nextOrder[destination],
      nextOrder[index],
    ];
    setOrderList(orderKey, nextOrder);
    setBusyConfig(true);
    setMessage("");
    setMessageIsError(false);

    try {
      const response = await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ [orderKey]: nextOrder }),
      });
      const result = await readResponse(response);
      if (result.retroOrder) setRetroOrder(normalizeRetroOrder(result.retroOrder));
      if (result.albumOrder) setAlbumOrder(normalizeAlbumOrder(result.albumOrder));
      setMessage("Đã lưu thứ tự hiển thị ảnh.");
    } catch (error) {
      setOrderList(orderKey, previousOrder);
      setMessage(
        error instanceof Error ? error.message : "Không thể lưu thứ tự ảnh.",
      );
      setMessageIsError(true);
    } finally {
      setBusyConfig(false);
    }
  }

  const storyPreviews = storyPhotos(
    Object.fromEntries(slots.map(slot => [slot.id, slot.previewUrl])),
    storyLeftOrder,
    storyRightOrder,
  );

  function updateMemory(index: number, patch: Partial<StoryConfig["milestones"][number]>) {
    setStory(current => ({
      ...current,
      milestones: current.milestones.map((item, i) => i === index ? { ...item, ...patch } : item),
    }));
  }

  async function saveStory() {
    setBusyConfig(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const result = await readResponse(await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ story }),
      }));
      setStory(normalizeStory(result.story));
      setMessage("Đã lưu hành trình tình yêu.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể lưu hành trình tình yêu.");
      setMessageIsError(true);
    } finally {
      setBusyConfig(false);
    }
  }

  async function saveAlbum() {
    setBusyConfig(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const result = await readResponse(await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ album }),
      }));
      if (result.album) setAlbum(normalizeAlbumConfig(result.album));
      setMessage("Đã lưu tiêu đề, hướng dẫn và vùng hiển thị album.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể lưu cấu hình album.");
      setMessageIsError(true);
    } finally {
      setBusyConfig(false);
    }
  }

  async function uploadAlbumBatch(files: FileList | File[]) {
    const selected = Array.from(files);
    const available = albumOrder
      .map((id) => slotById.get(id))
      .filter((slot): slot is ManagedSlot => slot !== undefined && !slot.previewUrl);
    const assignments = available.slice(0, selected.length);
    if (!selected.length) return;
    if (!assignments.length) {
      setMessage("Đã đủ 10 spread album. Thay hoặc xóa ảnh hiện có để tải thêm.");
      setMessageIsError(true);
      return;
    }
    for (let index = 0; index < assignments.length; index += 1) {
      await uploadImage(assignments[index], selected[index]);
    }
    if (selected.length > assignments.length) {
      setMessage(`Đã tải ${assignments.length} ảnh spread vào các ô trống đầu tiên. ${selected.length - assignments.length} ảnh chưa được gán vì album chỉ có 10 spread.`);
      setMessageIsError(true);
    }
  }

  async function saveGiftInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyConfig(true);
    setMessage("");
    setMessageIsError(false);

    try {
      const response = await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ gift }),
      });
      const result = await readResponse(response);
      if (result.gift) setGift(normalizeGiftConfig(result.gift));
      setMessage("Đã lưu thông tin ngân hàng mừng cưới.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Không thể lưu thông tin mừng cưới.",
      );
      setMessageIsError(true);
    } finally {
      setBusyConfig(false);
    }
  }

  async function uploadMusic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!musicFile || !musicTitle.trim()) {
      setMessageIsError(true);
      setMessage("Hãy chọn file MP3 và nhập tên bài hát.");
      return;
    }
    if (
      musicFile.type !== "audio/mpeg" ||
      !musicFile.name.toLowerCase().endsWith(".mp3")
    ) {
      setMessageIsError(true);
      setMessage("Chỉ hỗ trợ file MP3.");
      return;
    }
    if (musicFile.size > 30 * 1024 * 1024) {
      setMessageIsError(true);
      setMessage("Mỗi file MP3 cần nhỏ hơn 30 MB.");
      return;
    }

    setBusyMusic(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const slug =
        musicTitle
          .trim()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 60) || "wedding-track";
      const blob = await upload(
        `wedding/music/tracks/${slug}.mp3`,
        musicFile,
        {
          access: "public",
          contentType: "audio/mpeg",
          handleUploadUrl: "/api/admin",
          headers: authHeaders(),
          clientPayload: JSON.stringify({
            kind: "music",
            title: musicTitle.trim(),
          }),
          multipart: true,
        },
      );
      const nextTracks = [
        ...musicTracks,
        {
          pathname: blob.pathname,
          url: blob.url,
          title: musicTitle.trim(),
          enabled: true,
        },
      ];
      const response = await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          tracks: nextTracks.map(({ pathname, title, enabled }) => ({
            pathname,
            title,
            enabled,
          })),
        }),
      });
      const result = await readResponse(response);
      setMusicTracks(result.musicTracks ?? []);
      setMusicFile(null);
      setMusicTitle("");
      const input = document.querySelector<HTMLInputElement>(
        'input[type="file"][data-role="music"]',
      );
      if (input) input.value = "";
      setMessage(`Đã tải lên "${musicTitle.trim()}".`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể tải MP3 lên.",
      );
      setMessageIsError(true);
    } finally {
      setBusyMusic(false);
    }
  }

  async function saveMusicTracks(
    nextTracks: ManagedMusicTrack[],
    previousTracks?: ManagedMusicTrack[],
  ) {
    setBusyMusic(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const response = await fetch("/api/admin", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          tracks: nextTracks.map(({ pathname, title, enabled }) => ({
            pathname,
            title,
            enabled,
          })),
        }),
      });
      const result = await readResponse(response);
      setMusicTracks(result.musicTracks ?? []);
      setMessage("Đã lưu danh sách phát.");
    } catch (error) {
      if (previousTracks) setMusicTracks(previousTracks);
      setMessage(
        error instanceof Error ? error.message : "Không thể lưu playlist.",
      );
      setMessageIsError(true);
    } finally {
      setBusyMusic(false);
    }
  }

  function moveMusicTrack(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= musicTracks.length || busyMusic) {
      return;
    }

    const previousTracks = musicTracks;
    const nextTracks = [...musicTracks];
    [nextTracks[index], nextTracks[destination]] = [
      nextTracks[destination],
      nextTracks[index],
    ];
    setMusicTracks(nextTracks);
    void saveMusicTracks(nextTracks, previousTracks);
  }

  async function deleteMusicTrack(track: ManagedMusicTrack) {
    if (!window.confirm(`Xóa "${track.title}" khỏi Blob và playlist?`)) return;
    setBusyMusic(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const response = await fetch("/api/admin", {
        method: "DELETE",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ pathname: track.pathname }),
      });
      const result = await readResponse(response);
      setMusicTracks(result.musicTracks ?? []);
      setMessage(`Đã xóa "${track.title}".`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể xóa bài hát.",
      );
      setMessageIsError(true);
    } finally {
      setBusyMusic(false);
    }
  }

  async function signOut() {
    try {
      const response = await fetch("/api/admin-session", { method: "DELETE" });
      await readResponse(response);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể đăng xuất an toàn.",
      );
      setMessageIsError(true);
      return;
    }
    setAuthenticated(false);
    setPassword("");
    setSlots([]);
    setMusicTracks([]);
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
    setPreviewOverrides({});
    setMessage("");
    window.history.replaceState(null, "", "/admin");
  }

  const slotById = new Map(slots.map((slot) => [slot.id, slot]));
  const heroBackgroundSlots = slots.filter(
    (slot) => slot.group === "hero-background",
  );
  const heroDesktopPreview =
    previewOverrides["bg-hero-desktop"] ??
    slotById.get("bg-hero-desktop")?.previewUrl ??
    "";

  return (
    <Shell>
      <Header>
        <a className="brand" href="/">
          <ArrowLeft size={15} /> Về thiệp cưới
        </a>
        {authenticated && (
          <ActionButton type="button" onClick={signOut} style={{ marginTop: 0 }}>
            <LogOut size={15} /> Đăng xuất
          </ActionButton>
        )}
      </Header>

      <Title>Quản lý thiệp cưới Hùng Anh &amp; Mỹ Xinh</Title>
      <Intro>
        Tải ảnh mới cho từng section trên thiệp, sắp xếp thứ tự cụm ảnh Retro,
        album ảnh cưới, chỉnh sửa hành trình tình yêu, cập nhật thông tin mừng cưới/QR và quản lý danh
        sách nhạc nền. Ảnh sau khi lưu được ghi bền vững vào cấu hình Vercel
        Blob và hiển thị ngay khi tải lại trang công khai.
      </Intro>

      {message && (
        <Message $error={messageIsError} role={messageIsError ? "alert" : "status"}>
          {message}
        </Message>
      )}

      {checkingSession ? (
        <Message>Đang kiểm tra phiên quản trị...</Message>
      ) : !authenticated ? (
        <LoginCard onSubmit={signIn}>
          <label htmlFor="admin-password">Mật khẩu quản trị</label>
          <div className="password-field">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className="password-visibility"
              type="button"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <ActionButton type="submit" disabled={busy}>
            {busy ? "ĐANG KẾT NỐI..." : "VÀO QUẢN LÝ"}
          </ActionButton>
        </LoginCard>
      ) : (
        <>
          {SLOT_SECTIONS.map((section) => {
            const orderKey = section.orderKey;
            const sectionSlots = section.id === "album"
              ? [
                  ...slots.filter((slot) => slot.group === "album-background"),
                  ...getOrderList("albumOrder")
                    .map((id) => slotById.get(id))
                    .filter((slot): slot is ManagedSlot => Boolean(slot)),
                ]
              : orderKey
              ? getOrderList(orderKey)
                  .map((id) => slotById.get(id))
                  .filter((slot): slot is ManagedSlot => Boolean(slot))
              : slots.filter((slot) =>
                  section.id === "couple"
                    ? slot.group === "couple" ||
                      slot.id === "bg-couple" ||
                      slot.id === "bg-couple-mobile"
                    : section.id === "backgrounds"
                      ? section.groups.includes(slot.group) &&
                        slot.id !== "bg-couple" &&
                        slot.id !== "bg-couple-mobile"
                      : section.groups.includes(slot.group),
                );

            return (
              <GroupSection key={section.id} id={`admin-${section.id}`}>
                <h2>{section.title}</h2>
                <p>{section.description}</p>

                {section.id === "couple" && (
                  <div className="hero-subsection" aria-label="Background giới thiệu cô dâu chú rể">
                    <div className="hero-subsection-head">
                      <h3>Background Desktop và Mobile</h3>
                      <p>
                        Desktop dùng ảnh riêng nếu đã tải lên. Mobile ưu tiên ảnh
                        Mobile, sau đó dùng ảnh Desktop. Xóa ảnh tùy chỉnh để trở
                        về nền mặc định của section.
                      </p>
                    </div>
                  </div>
                )}

                {section.id === "retro" && heroBackgroundSlots.length > 0 && (
                  <div
                    className="hero-subsection"
                    id="admin-hero-background"
                    aria-label="Hero Background"
                  >
                    <div className="hero-subsection-head">
                      <h3>Hero Background</h3>
                      <p>
                        Tải ảnh nền riêng cho Desktop (ưu tiên ngang 16:9, hỗ trợ
                        4K 3840 × 2160 px) và Mobile (ưu tiên dọc 9:16, hỗ trợ 4K
                        2160 × 3840 px). Nếu chưa cấu hình Mobile, website sẽ tự
                        dùng background Desktop; nếu xóa cả hai, website dùng nền
                        lụa mặc định.
                      </p>
                    </div>

                    <SlotGrid aria-label="Hero Background Desktop và Mobile">
                      {heroBackgroundSlots.map((bgSlot) => {
                        const uploadType = getPreferredUploadContentType(bgSlot);
                        const customSrc =
                          previewOverrides[bgSlot.id] ?? bgSlot.previewUrl;
                        const effectiveSrc =
                          customSrc ||
                          (bgSlot.id === "bg-hero-mobile" && heroDesktopPreview
                            ? heroDesktopPreview
                            : "/images/hero-silk-background.webp");
                        const statusLabel = bgSlot.previewUrl
                          ? "Đã tùy chỉnh"
                          : bgSlot.id === "bg-hero-mobile" &&
                              slotById.get("bg-hero-desktop")?.previewUrl
                            ? "Kế thừa Desktop"
                            : "Mặc định hiện tại";

                        return (
                          <SlotCard key={bgSlot.id}>
                            <ImagePreview
                              key={effectiveSrc}
                              src={effectiveSrc}
                              alt={bgSlot.label}
                              width={bgSlot.width}
                              height={
                                bgSlot.id === "bg-hero-mobile"
                                  ? Math.round(bgSlot.width * 0.75)
                                  : bgSlot.height
                              }
                              contain={false}
                              dragging={draggingSlotId === bgSlot.id}
                              onDragEnter={() => setDraggingSlotId(bgSlot.id)}
                              onDragLeave={() => setDraggingSlotId(null)}
                              onDrop={(file) => {
                                setDraggingSlotId(null);
                                if (file) void uploadImage(bgSlot, file);
                              }}
                            />
                            <div className="content">
                              <div className="card-head">
                                <h3>{bgSlot.label}</h3>
                                <span
                                  className={
                                    bgSlot.previewUrl
                                      ? "status-badge active"
                                      : "status-badge"
                                  }
                                >
                                  {statusLabel}
                                </span>
                              </div>
                              <code>
                                {getImageBlobPath(bgSlot.id, uploadType)}
                              </code>
                              <p className="guidance">
                                Hỗ trợ PNG, JPG, JPEG, WebP — tối đa{" "}
                                {bgSlot.width} × {bgSlot.height} px (4K, tỷ lệ{" "}
                                {getAspectRatio(bgSlot.width, bgSlot.height)}).
                                Giữ nguyên màu sắc gốc, không phủ overlay.
                              </p>
                              <label>
                                <span className="sr-only">
                                  Chọn ảnh cho {bgSlot.label}
                                </span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp,image/*"
                                  data-slot={bgSlot.id}
                                  className="sr-only"
                                  disabled={busySlotId !== null}
                                  onChange={(event) => {
                                    const file = event.currentTarget.files?.[0];
                                    if (file) void uploadImage(bgSlot, file);
                                    event.currentTarget.value = "";
                                  }}
                                />
                              </label>

                              <div className="card-actions">
                                <ActionButton
                                  type="button"
                                  disabled={busySlotId !== null}
                                  onClick={() =>
                                    document
                                      .querySelector<HTMLInputElement>(
                                        `input[type="file"][data-slot="${bgSlot.id}"]`,
                                      )
                                      ?.click()
                                  }
                                >
                                  <Upload size={15} />
                                  {busySlotId === bgSlot.id
                                    ? "ĐANG TẢI LÊN..."
                                    : bgSlot.previewUrl
                                      ? "THAY BACKGROUND"
                                      : "TẢI BACKGROUND"}
                                </ActionButton>

                                {bgSlot.optional && bgSlot.previewUrl && (
                                  <SecondaryButton
                                    type="button"
                                    disabled={busySlotId !== null}
                                    onClick={() =>
                                      void removeOptionalImage(bgSlot)
                                    }
                                  >
                                    <Trash2 size={14} /> Xóa background
                                  </SecondaryButton>
                                )}
                                {busySlotId === bgSlot.id && (
                                  <progress aria-label={`Tải ${bgSlot.label}`} value={uploadProgress} max={100} />
                                )}
                              </div>
                            </div>
                          </SlotCard>
                        );
                      })}
                    </SlotGrid>
                  </div>
                )}

                {section.id === "retro" && (
                  <h3 className="hero-photos-heading">
                    Cụm ảnh cưới Polaroid (Hero)
                  </h3>
                )}

                {section.id === "story" && (
                  <StoryFields>
                    <label>Tiêu đề hành trình
                      <input maxLength={60} value={story.title} disabled={busyConfig}
                        onChange={e => setStory({ ...story, title: e.target.value })} />
                    </label>
                  </StoryFields>
                )}
                {section.id === "album" && (
                  <>
                    <StoryFields>
                      <label>Tiêu đề album
                        <input maxLength={80} value={album.title} disabled={busyConfig}
                          onChange={(event) => setAlbum((current) => ({ ...current, title: event.target.value }))} />
                      </label>
                      <label>Dòng mô tả
                        <input maxLength={160} value={album.subtitle} disabled={busyConfig}
                          onChange={(event) => setAlbum((current) => ({ ...current, subtitle: event.target.value }))} />
                      </label>
                      <label>Hướng dẫn lật trang
                        <input maxLength={100} value={album.instruction} disabled={busyConfig}
                          onChange={(event) => setAlbum((current) => ({ ...current, instruction: event.target.value }))} />
                      </label>
                    </StoryFields>
                    <div className="hero-subsection">
                      <div className="hero-subsection-head">
                        <h3>Album Photos · tối đa 10 ảnh spread</h3>
                        <p>Mỗi ảnh tải lên là toàn bộ bố cục hai trang. Website tự tách ảnh trái/phải và uốn theo giấy. Chọn nhiều ảnh để điền vào các spread còn trống; kéo thả thẻ ảnh để sắp xếp.</p>
                      </div>
                      <label>
                        <span className="sr-only">Chọn nhiều ảnh cho album</span>
                        <input type="file" accept="image/*" multiple data-slot="album-batch" className="sr-only" disabled={busySlotId !== null} onChange={(event) => { const files = event.currentTarget.files; if (files) void uploadAlbumBatch(files); event.currentTarget.value = ""; }} />
                      </label>
                      <ActionButton type="button" disabled={busySlotId !== null} onClick={() => document.querySelector<HTMLInputElement>('input[type="file"][data-slot="album-batch"]')?.click()}>
                        <Upload size={15} /> TẢI NHIỀU SPREAD VÀO CÁC Ô TRỐNG
                      </ActionButton>
                    </div>
                  </>
                )}
                <SlotGrid aria-label={section.title}>
                  {sectionSlots.map((slot, itemIndex) => {
                    const index = memorySlots.findIndex(memory => memory.id === slot.id);
                    const memory = story.milestones[index];
                    const albumPhotoIndex = slot.group === "album" ? albumOrder.indexOf(slot.id as AlbumSlotId) : -1;
                    const canReorder = orderKey !== undefined && slot.group !== "album-background";
                    const preview = previewOverrides[slot.id] ?? (memory ? storyPreviews[index] : slot.previewUrl);
                    const previewSrc = preview || (slot.id === "bg-album" ? "/images/wedding-album-open.png" : "");
                    const containPreview =
                      slot.preserveQrSharpness ||
                      slot.preserveTransparency ||
                      slot.group === "album-background" ||
                      slot.group === "album" ||
                      slot.id === "gift-box" ||
                      slot.id === "opening-wax-seal";
                    const uploadType = getPreferredUploadContentType(slot);

                    return (
                      <SlotCard
                        key={slot.id}
                        draggable={slot.group === "album"}
                        onDragStart={slot.group === "album" ? (event) => { event.dataTransfer.setData("text/x-album-slot", slot.id); event.dataTransfer.effectAllowed = "move"; } : undefined}
                        onDragOver={slot.group === "album" ? (event) => { if (Array.from(event.dataTransfer.types).includes("text/x-album-slot")) event.preventDefault(); } : undefined}
                        onDrop={slot.group === "album" ? (event) => {
                          const draggedId = event.dataTransfer.getData("text/x-album-slot") as AlbumSlotId;
                          if (!draggedId || draggedId === slot.id) return;
                          event.preventDefault();
                          const from = albumOrder.indexOf(draggedId);
                          const to = albumOrder.indexOf(slot.id as AlbumSlotId);
                          if (from >= 0 && to >= 0) void moveOrderedSlot("albumOrder", from, to - from);
                        } : undefined}
                      >
                        <ImagePreview
                          key={previewSrc}
                          src={previewSrc}
                          position={memory ? `${memory.x}% ${memory.y}%` : undefined}
                          alt={slot.label}
                          width={slot.width}
                          height={slot.height}
                          contain={containPreview}
                          dragging={draggingSlotId === slot.id}
                          onDragEnter={() => setDraggingSlotId(slot.id)}
                          onDragLeave={() => setDraggingSlotId(null)}
                          onDrop={(file) => {
                            setDraggingSlotId(null);
                            if (file) void uploadImage(slot, file);
                          }}
                        />
                        <div className="content">
                          <div className="card-head">
                            <h3>{slot.label}</h3>
                            {canReorder && (
                              <span className="order-badge">
                                #{slot.group === "album" ? albumPhotoIndex + 1 : itemIndex + 1}
                              </span>
                            )}
                          </div>
                          {memory && (
                            <StoryFields>
                              <label>Tiêu đề {index + 1}
                                <input value={memory.heading} maxLength={40} disabled={busyConfig}
                                  onChange={e => updateMemory(index, { heading: e.target.value })} />
                              </label>
                              <label>Mô tả {index + 1}
                                <textarea rows={4} value={memory.description} maxLength={180} disabled={busyConfig}
                                  onChange={e => updateMemory(index, { description: e.target.value })} />
                              </label>
                              {(["x", "y"] as const).map(axis => (
                                <label key={axis}>Vị trí {axis === "x" ? "ngang" : "dọc"} · {memory[axis]}%
                                  <input type="range" value={memory[axis]} disabled={busyConfig}
                                    onChange={e => updateMemory(index, { [axis]: e.target.valueAsNumber })} />
                                </label>
                              ))}
                            </StoryFields>
                          )}
                          <code>
                            {getImageBlobPath(slot.id, uploadType)}
                          </code>
                          <p className="guidance">
                            Gợi ý: {slot.width} × {slot.height} px (tỷ lệ{" "}
                            {getAspectRatio(slot.width, slot.height)}).
                            {slot.preserveQrSharpness
                              ? " Lưu PNG nguyên vẹn, không cắt và không thêm hiệu ứng để quét QR chính xác."
                              : slot.id === "opening-wax-seal"
                                ? " Nền kem được tách tự động và giữ trong suốt."
                                : " Tối ưu WebP giữ đúng tỷ lệ gốc."}
                          </p>
                          <label>
                            <span className="sr-only">
                              Chọn ảnh cho {slot.label}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              data-slot={slot.id}
                              className="sr-only"
                              disabled={busySlotId !== null}
                              onChange={(event) => {
                                const file = event.currentTarget.files?.[0];
                                if (file) void uploadImage(slot, file);
                                event.currentTarget.value = "";
                              }}
                            />
                          </label>

                          <div className="card-actions">
                            <ActionButton
                              type="button"
                              disabled={busySlotId !== null}
                              onClick={() =>
                                document
                                  .querySelector<HTMLInputElement>(
                                    `input[type="file"][data-slot="${slot.id}"]`,
                                  )
                                  ?.click()
                              }
                            >
                              <Upload size={15} />
                              {busySlotId === slot.id
                                ? "ĐANG TẢI LÊN..."
                                : slot.previewUrl
                                  ? "THAY ẢNH"
                                  : "TẢI ẢNH LÊN"}
                            </ActionButton>

                            {slot.optional && slot.previewUrl && (
                              <SecondaryButton
                                type="button"
                                disabled={busySlotId !== null}
                                onClick={() => void removeOptionalImage(slot)}
                              >
                                <Trash2 size={14} /> Xóa ảnh
                              </SecondaryButton>
                            )}
                            {busySlotId === slot.id && (
                              <progress aria-label={`Tải ${slot.label}`} value={uploadProgress} max={100} />
                            )}

                            {canReorder && (
                              <div className="order-controls">
                                <button
                                  type="button"
                                  className="icon-btn"
                                  aria-label={`Đưa ${slot.label} lên trước`}
                                  title="Đưa lên trước"
                                  disabled={busyConfig || (slot.group === "album" ? albumPhotoIndex === 0 : itemIndex === 0)}
                                  onClick={() =>
                                    void moveOrderedSlot(orderKey, slot.group === "album" ? albumPhotoIndex : itemIndex, -1)
                                  }
                                >
                                  <ArrowUp size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  aria-label={`Đưa ${slot.label} xuống sau`}
                                  title="Đưa xuống sau"
                                  disabled={
                                    busyConfig ||
                                    slot.group === "album" ? albumPhotoIndex === albumOrder.length - 1 : itemIndex === sectionSlots.length - 1
                                  }
                                  onClick={() =>
                                    void moveOrderedSlot(orderKey, slot.group === "album" ? albumPhotoIndex : itemIndex, 1)
                                  }
                                >
                                  <ArrowDown size={15} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </SlotCard>
                    );
                  })}
                </SlotGrid>

                {section.id === "story" && (
                  <ActionButton type="button" onClick={saveStory} disabled={busyConfig || !!busySlotId}>
                    LƯU NỘI DUNG VÀ VỊ TRÍ ẢNH
                  </ActionButton>
                )}
                {section.id === "album" && (
                  <ActionButton type="button" onClick={saveAlbum} disabled={busyConfig || !!busySlotId}>
                    <Save size={15} /> LƯU CẤU HÌNH ALBUM
                  </ActionButton>
                )}
                {section.id === "gift" && (
                  <GiftInfoPanel onSubmit={saveGiftInfo}>
                    <h3>Thông tin tài khoản trong modal “Hộp Quà Yêu Thương”</h3>
                    <p className="gift-help">
                      Chỉ những người đã tải mã QR mới xuất hiện trong modal. Nút
                      “Sao chép số tài khoản” chỉ hiện khi bạn nhập số tài khoản.
                    </p>
                    <div className="gift-cols">
                      <fieldset>
                        <legend>Chú rể</legend>
                        <label>
                          Tên hiển thị
                          <input
                            type="text"
                            maxLength={100}
                            value={gift.groom.holderName}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                groom: {
                                  ...current.groom,
                                  holderName: event.target.value,
                                },
                              }))
                            }
                            placeholder="Lý Hùng Anh"
                          />
                        </label>
                        <label>
                          Tên ngân hàng
                          <input
                            type="text"
                            maxLength={100}
                            value={gift.groom.bankName}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                groom: {
                                  ...current.groom,
                                  bankName: event.target.value,
                                },
                              }))
                            }
                            placeholder="VD: Vietcombank"
                          />
                        </label>
                        <label>
                          Số tài khoản (tùy chọn)
                          <input
                            type="text"
                            maxLength={40}
                            value={gift.groom.accountNumber}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                groom: {
                                  ...current.groom,
                                  accountNumber: event.target.value,
                                },
                              }))
                            }
                            placeholder="Để trống nếu chỉ dùng QR"
                          />
                        </label>
                      </fieldset>

                      <fieldset>
                        <legend>Cô dâu</legend>
                        <label>
                          Tên hiển thị
                          <input
                            type="text"
                            maxLength={100}
                            value={gift.bride.holderName}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                bride: {
                                  ...current.bride,
                                  holderName: event.target.value,
                                },
                              }))
                            }
                            placeholder="Thái Thị Mỹ Xinh"
                          />
                        </label>
                        <label>
                          Tên ngân hàng
                          <input
                            type="text"
                            maxLength={100}
                            value={gift.bride.bankName}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                bride: {
                                  ...current.bride,
                                  bankName: event.target.value,
                                },
                              }))
                            }
                            placeholder="VD: Techcombank"
                          />
                        </label>
                        <label>
                          Số tài khoản (tùy chọn)
                          <input
                            type="text"
                            maxLength={40}
                            value={gift.bride.accountNumber}
                            onChange={(event) =>
                              setGift((current) => ({
                                ...current,
                                bride: {
                                  ...current.bride,
                                  accountNumber: event.target.value,
                                },
                              }))
                            }
                            placeholder="Để trống nếu chỉ dùng QR"
                          />
                        </label>
                      </fieldset>
                    </div>
                    <ActionButton type="submit" disabled={busyConfig}>
                      <Save size={15} />
                      {busyConfig ? "ĐANG LƯU..." : "LƯU THÔNG TIN MỪNG CƯỚI"}
                    </ActionButton>
                  </GiftInfoPanel>
                )}
              </GroupSection>
            );
          })}

          <GroupSection id="admin-music">
            <h2>Danh sách nhạc nền</h2>
            <p>
              Tải MP3 lên Vercel Blob, bật những bài muốn khách nghe và lưu
              playlist. File được tải công khai; chỉ tải nhạc bạn có quyền sử
              dụng.
            </p>
            <MusicPanel>
              <form className="upload-form" onSubmit={uploadMusic}>
                <label>
                  Tên bài hát
                  <input
                    type="text"
                    maxLength={100}
                    value={musicTitle}
                    onChange={(event) => setMusicTitle(event.target.value)}
                    required
                  />
                </label>
                <label>
                  File MP3 (tối đa 30 MB)
                  <input
                    type="file"
                    accept=".mp3,audio/mpeg"
                    data-role="music"
                    onChange={(event) =>
                      setMusicFile(event.currentTarget.files?.[0] ?? null)
                    }
                    required
                  />
                </label>
                <ActionButton type="submit" disabled={busyMusic}>
                  <Music2 size={16} />
                  {busyMusic ? "ĐANG XỬ LÝ..." : "TẢI MP3 LÊN"}
                </ActionButton>
              </form>
              {musicTracks.length ? (
                <div className="track-list">
                  {musicTracks.map((track, index) => (
                    <div className="track" key={track.pathname}>
                      <label>
                        <span className="sr-only">Tên bài</span>
                        <input
                          type="text"
                          maxLength={100}
                          value={track.title}
                          disabled={busyMusic}
                          onChange={(event) =>
                            setMusicTracks((current) =>
                              current.map((item) =>
                                item.pathname === track.pathname
                                  ? { ...item, title: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </label>
                      <label className="enabled">
                        <input
                          type="checkbox"
                          checked={track.enabled}
                          disabled={busyMusic}
                          onChange={(event) => {
                            const next = musicTracks.map((item) =>
                              item.pathname === track.pathname
                                ? { ...item, enabled: event.target.checked }
                                : item,
                            );
                            setMusicTracks(next);
                            void saveMusicTracks(next, musicTracks);
                          }}
                        />
                        Bật
                      </label>
                      <div className="move-controls">
                        <button
                          type="button"
                          aria-label={`Di chuyển ${track.title} lên`}
                          title="Di chuyển lên"
                          disabled={busyMusic || index === 0}
                          onClick={() => moveMusicTrack(index, -1)}
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Di chuyển ${track.title} xuống`}
                          title="Di chuyển xuống"
                          disabled={
                            busyMusic || index === musicTracks.length - 1
                          }
                          onClick={() => moveMusicTrack(index, 1)}
                        >
                          <ArrowDown size={16} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="delete"
                        aria-label={`Xóa ${track.title}`}
                        disabled={busyMusic}
                        onClick={() => void deleteMusicTrack(track)}
                      >
                        <Trash2 size={17} />
                      </button>
                      <ActionButton
                        type="button"
                        disabled={busyMusic || !track.title.trim()}
                        onClick={() => void saveMusicTracks(musicTracks)}
                      >
                        LƯU TÊN
                      </ActionButton>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">
                  Chưa có bài nhạc. Tải file MP3 đầu tiên lên.
                </p>
              )}
            </MusicPanel>
          </GroupSection>
        </>
      )}

      {authenticated && slots.length === 0 && (
        <Message $error>
          Không tìm thấy vị trí ảnh. Tải lại trang để thử lại.
        </Message>
      )}
    </Shell>
  );
}

function getAspectRatio(width: number, height: number): string {
  let a = width;
  let b = height;
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return `${width / a}:${height / a}`;
}

function ImagePreview({
  position,
  src,
  alt,
  width,
  height,
  contain,
  dragging,
  onDragEnter,
  onDragLeave,
  onDrop,
}: {
  position?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  contain: boolean;
  dragging: boolean;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDrop: (file: File | undefined) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`preview${contain ? " contain-preview" : ""}${dragging ? " dragging" : ""}`}
      style={{ aspectRatio: `${width} / ${height}`, ...(position && { width: "min(100%, 232px)", margin: "0 auto" }) }}
      onDragOver={(event) => {
        if (Array.from(event.dataTransfer.types).includes("Files")) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }
      }}
      onDragEnter={(event) => {
        if (Array.from(event.dataTransfer.types).includes("Files")) {
          event.preventDefault();
          onDragEnter();
        }
      }}
      onDragLeave={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          onDragLeave();
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop(event.dataTransfer.files[0]);
      }}
    >
      {failed || !src ? (
        <>
          <ImagePlus size={24} aria-hidden="true" />
          <span>Chưa có ảnh</span>
        </>
      ) : (
        <img src={src} alt={alt} style={{ objectPosition: position }} onError={() => setFailed(true)} />
      )}
      <span className="drop-hint" aria-hidden="true">
        Thả ảnh để tải lên
      </span>
    </div>
  );
}

export default AdminApp;
