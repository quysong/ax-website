export async function optimizeImageForBlob(
  sourceUrl: string,
  maxWidth: number,
  maxHeight: number,
  removeWaxBackground = false,
  preserveQrSharpness = false,
  highQualityWebp = false,
  preserveTransparency = false,
): Promise<File> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const loadedImage = new Image();
    loadedImage.onload = () => resolve(loadedImage);
    loadedImage.onerror = () => reject(new Error("Không thể đọc tệp hình ảnh."));
    loadedImage.src = sourceUrl;
  });
  const scale = Math.min(
    1,
    maxWidth / image.naturalWidth,
    maxHeight / image.naturalHeight,
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Không thể tối ưu ảnh trên trình duyệt này.");
  context.imageSmoothingEnabled = !preserveQrSharpness;
  if (!preserveQrSharpness) {
    context.imageSmoothingQuality = "high";
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const outputCanvas = removeWaxBackground
    ? removeWaxSealBackground(canvas)
    : canvas;

  const targetType = preserveQrSharpness || preserveTransparency
    ? "image/png"
    : "image/webp";
  const filename = preserveQrSharpness ? "image.png" : "image.webp";
  const quality = preserveQrSharpness || preserveTransparency
    ? undefined
    : removeWaxBackground || highQualityWebp
      ? 0.92
      : 0.86;

  const encoded = await new Promise<Blob>((resolve, reject) => {
    outputCanvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(
              new Error(
                preserveQrSharpness
                  ? "Không thể xử lý ảnh mã QR sang PNG."
                  : "Không thể chuyển ảnh sang định dạng WebP.",
              ),
            ),
      targetType,
      quality,
    );
  });

  return new File([encoded], filename, {
    type: targetType,
    lastModified: Date.now(),
  });
}

export function removeWaxSealBackground(
  source: HTMLCanvasElement,
): HTMLCanvasElement {
  const context = source.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Không thể xử lý nền con dấu trên trình duyệt này.");

  const { width, height } = source;
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  const pixelCount = width * height;
  let transparentPixels = 0;
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] < 250) transparentPixels += 1;
  }
  const hasTransparency = transparentPixels > pixelCount * 0.01;

  if (!hasTransparency) {
    const sampleCorner = (centerX: number, centerY: number): number[] => {
      const color = [0, 0, 0];
      let samples = 0;
      for (let y = centerY - 2; y <= centerY + 2; y += 1) {
        for (let x = centerX - 2; x <= centerX + 2; x += 1) {
          if (x < 0 || y < 0 || x >= width || y >= height) continue;
          const offset = (y * width + x) * 4;
          for (let channel = 0; channel < 3; channel += 1) {
            color[channel] += data[offset + channel];
          }
          samples += 1;
        }
      }
      return color.map((value) => value / samples);
    };

    const corners = [
      sampleCorner(2, 2),
      sampleCorner(width - 3, 2),
      sampleCorner(2, height - 3),
      sampleCorner(width - 3, height - 3),
    ];
    const distances = new Float32Array(pixelCount);
    const backgrounds = new Float32Array(pixelCount * 3);
    for (let y = 0; y < height; y += 1) {
      const vertical = y / Math.max(1, height - 1);
      for (let x = 0; x < width; x += 1) {
        const horizontal = x / Math.max(1, width - 1);
        const pixelIndex = y * width + x;
        const offset = pixelIndex * 4;
        let squaredDistance = 0;
        for (let channel = 0; channel < 3; channel += 1) {
          const top =
            corners[0][channel] * (1 - horizontal) +
            corners[1][channel] * horizontal;
          const bottom =
            corners[2][channel] * (1 - horizontal) +
            corners[3][channel] * horizontal;
          const background =
            top * (1 - vertical) + bottom * vertical;
          backgrounds[pixelIndex * 3 + channel] = background;
          const difference = data[offset + channel] - background;
          squaredDistance += difference * difference;
        }
        distances[pixelIndex] = Math.sqrt(squaredDistance);
      }
    }

    const connected = new Uint8Array(pixelCount);
    const queue = new Int32Array(pixelCount);
    let tail = 0;
    // Restrict removal to pixels connected to the outside so the monogram stays intact.
    const addBackgroundPixel = (index: number) => {
      if (connected[index] !== 0) return;
      if (distances[index] > 200) {
        connected[index] = 2;
        return;
      }
      connected[index] = 1;
      queue[tail] = index;
      tail += 1;
    };

    for (let x = 0; x < width; x += 1) {
      addBackgroundPixel(x);
      addBackgroundPixel((height - 1) * width + x);
    }
    for (let y = 0; y < height; y += 1) {
      addBackgroundPixel(y * width);
      addBackgroundPixel(y * width + width - 1);
    }

    for (let head = 0; head < tail; head += 1) {
      const index = queue[head];
      const x = index % width;
      const y = Math.floor(index / width);
      if (x > 0) addBackgroundPixel(index - 1);
      if (x + 1 < width) addBackgroundPixel(index + 1);
      if (y > 0) addBackgroundPixel(index - width);
      if (y + 1 < height) addBackgroundPixel(index + width);
    }

    for (let index = 0; index < pixelCount; index += 1) {
      if (connected[index] !== 1) continue;
      const offset = index * 4;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      const maximum = Math.max(red, green, blue);
      const minimum = Math.min(red, green, blue);
      const saturation = maximum === 0 ? 0 : (maximum - minimum) / maximum;
      const distanceOpacity = Math.max(
        0,
        Math.min(1, (distances[index] - 16) / 184),
      );
      const saturationOpacity = Math.max(
        0,
        Math.min(1, (saturation - 0.18) / 0.32),
      );
      const opacity = Math.min(distanceOpacity, saturationOpacity);
      if (opacity === 0) {
        data[offset] = 0;
        data[offset + 1] = 0;
        data[offset + 2] = 0;
        data[offset + 3] = 0;
        continue;
      }
      for (let channel = 0; channel < 3; channel += 1) {
        const background = backgrounds[index * 3 + channel];
        data[offset + channel] = Math.max(
          0,
          Math.min(
            255,
            Math.round(
              (data[offset + channel] - background * (1 - opacity)) / opacity,
            ),
          ),
        );
      }
      data[offset + 3] = Math.round(data[offset + 3] * opacity);
    }
    context.putImageData(image, 0, 0);
  }

  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] <= 8) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left || bottom < top) {
    throw new Error("Không tìm thấy viền con dấu trong ảnh đã chọn.");
  }

  const margin = Math.ceil(Math.max(width, height) * 0.025);
  const cropLeft = Math.max(0, left - margin);
  const cropTop = Math.max(0, top - margin);
  const cropWidth = Math.min(width, right + margin + 1) - cropLeft;
  const cropHeight = Math.min(height, bottom + margin + 1) - cropTop;
  const cropped = document.createElement("canvas");
  cropped.width = cropWidth;
  cropped.height = cropHeight;
  const croppedContext = cropped.getContext("2d");
  if (!croppedContext) {
    throw new Error("Không thể cắt ảnh con dấu trên trình duyệt này.");
  }
  croppedContext.drawImage(
    source,
    cropLeft,
    cropTop,
    cropWidth,
    cropHeight,
    0,
    0,
    cropWidth,
    cropHeight,
  );
  return cropped;
}
