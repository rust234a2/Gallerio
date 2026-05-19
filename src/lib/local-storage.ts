import { promises as fs } from "node:fs";
import path from "node:path";
import type { ImageStorage, StoredImage } from "@/lib/storage";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
} as const;

const SAFE_WORK_CODE_PATTERN = /^[A-Za-z0-9_-]+$/;

function hasImageSignature(bytes: Buffer, mimeType: keyof typeof IMAGE_EXTENSIONS) {
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

export function validateImageBytes(bytes: Buffer, mimeType: string) {
  if (!Object.hasOwn(IMAGE_EXTENSIONS, mimeType)) {
    throw new Error("Unsupported image type");
  }

  if (!hasImageSignature(bytes, mimeType as keyof typeof IMAGE_EXTENSIONS)) {
    throw new Error("Invalid image content");
  }
}

export class LocalImageStorage implements ImageStorage {
  constructor(private readonly root: string) {}

  async save(file: File, workCode: string): Promise<StoredImage> {
    if (!SAFE_WORK_CODE_PATTERN.test(workCode)) {
      throw new Error("Invalid work code");
    }

    const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
    if (!extension) {
      throw new Error("Unsupported image type");
    }

    const imagePath = `${workCode}.${extension}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    validateImageBytes(bytes, file.type);

    await fs.mkdir(this.root, { recursive: true });
    await fs.writeFile(path.join(/* turbopackIgnore: true */ this.root, imagePath), bytes, { flag: "wx" });

    return {
      imagePath,
      originalFilename: file.name
    };
  }

  async read(imagePath: string): Promise<Buffer> {
    return fs.readFile(path.join(/* turbopackIgnore: true */ this.root, path.basename(imagePath)));
  }

  async delete(imagePath: string): Promise<void> {
    await fs.rm(path.join(/* turbopackIgnore: true */ this.root, path.basename(imagePath)), { force: true });
  }
}

export const imageStorage = new LocalImageStorage(process.env.UPLOAD_DIR || "./uploads");
