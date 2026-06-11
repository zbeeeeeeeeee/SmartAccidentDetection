/**
 * 图片压缩工具 —— 在浏览器端使用 Canvas 进行缩放和画质压缩。
 *
 * 策略：
 * 1. 如果图片宽/高超过 1080p（1920×1080），等比缩放到该上限以内
 * 2. 如果输出文件大小超过 maxSizeMB，逐步降低 JPEG 画质直到满足要求
 * 3. 统一输出为 JPEG（事故图片不需透明通道）
 */

export interface CompressResult {
  /** 压缩后的 File 对象 */
  file: File;
  /** 压缩前的字节数 */
  originalSize: number;
  /** 压缩后的字节数 */
  compressedSize: number;
  /** 是否实际执行了压缩（缩放或降画质） */
  wasCompressed: boolean;
}

export interface CompressOptions {
  /** 最大宽度（默认 1920，对应 1080p） */
  maxWidth: number;
  /** 最大高度（默认 1080） */
  maxHeight: number;
  /** 输出文件体积上限，单位 MB（默认 2） */
  maxSizeMB: number;
  /** 初始 JPEG 画质（默认 0.8） */
  quality: number;
  /** 最低 JPEG 画质下限（默认 0.3），低于此值不再降低 */
  minQuality: number;
}

const DEFAULTS: CompressOptions = {
  maxWidth: 1920,
  maxHeight: 1080,
  maxSizeMB: 2,
  quality: 0.8,
  minQuality: 0.3,
};

/**
 * 加载图片元素
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = url;
  });
}

/**
 * 计算缩放后的尺寸，保持宽高比，不超过 maxWidth × maxHeight
 */
function calcTargetSize(
  srcW: number,
  srcH: number,
  maxW: number,
  maxH: number,
): { width: number; height: number } {
  if (srcW <= maxW && srcH <= maxH) {
    return { width: srcW, height: srcH };
  }
  const ratio = Math.min(maxW / srcW, maxH / srcH);
  return {
    width: Math.round(srcW * ratio),
    height: Math.round(srcH * ratio),
  };
}

/**
 * 用指定画质将 canvas 输出为 Blob
 */
function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      },
      "image/jpeg",
      quality,
    );
  });
}

/**
 * 压缩图片 —— 先缩放再降画质，返回压缩结果
 */
export async function compressImage(
  input: File,
  options?: Partial<CompressOptions>,
): Promise<CompressResult> {
  const opts: CompressOptions = { ...DEFAULTS, ...options };
  const maxSizeBytes = opts.maxSizeMB * 1024 * 1024;
  const originalSize = input.size;

  // 加载图片以获取原始尺寸
  const objectUrl = URL.createObjectURL(input);
  const img = await loadImage(objectUrl);
  URL.revokeObjectURL(objectUrl);

  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;

  // 步骤 1：计算目标尺寸
  const { width, height } = calcTargetSize(srcW, srcH, opts.maxWidth, opts.maxHeight);
  const needsResize = width !== srcW || height !== srcH;

  // 如果不需要缩放且原始文件已经 ≤ 上限，直接返回原文件
  if (!needsResize && originalSize <= maxSizeBytes) {
    return {
      file: input,
      originalSize,
      compressedSize: originalSize,
      wasCompressed: false,
    };
  }

  // 步骤 2：在 canvas 上绘制（缩放）
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, width, height);

  // 步骤 3：逐步降低画质直到文件体积 ≤ 上限
  let quality = opts.quality;
  let blob = await canvasToBlob(canvas, quality);

  while (blob.size > maxSizeBytes && quality > opts.minQuality) {
    quality = Math.round((quality - 0.1) * 10) / 10; // 每次降低 0.1
    if (quality < opts.minQuality) quality = opts.minQuality;
    blob = await canvasToBlob(canvas, quality);
  }

  // 如果最低画质仍超标，就用最低画质的结果
  const compressedSize = blob.size;

  // 生成新文件名（统一用 .jpg）
  const originalName = input.name.replace(/\.[^.]+$/, "");
  const newFile = new File([blob], `${originalName}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });

  return {
    file: newFile,
    originalSize,
    compressedSize,
    wasCompressed: true,
  };
}

/**
 * 格式化字节数为人类可读字符串
 */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
