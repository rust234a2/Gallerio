import { promises as fs } from "node:fs";
import path from "node:path";
import type { ImageStorage, StoredImage } from "@/lib/storage";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
} as const;

const SAFE_WORK_CODE_PATTERN = /^[A-Za-z0-9_-]+$/;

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
