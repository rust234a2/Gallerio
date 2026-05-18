import { promises as fs } from "node:fs";
import path from "node:path";
import type { ImageStorage, StoredImage } from "@/lib/storage";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
} as const;

export class LocalImageStorage implements ImageStorage {
  constructor(private readonly root: string) {}

  async save(file: File, workCode: string): Promise<StoredImage> {
    const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
    if (!extension) {
      throw new Error("Unsupported image type");
    }

    const imagePath = `${workCode}.${extension}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    await fs.mkdir(this.root, { recursive: true });
    await fs.writeFile(path.join(/* turbopackIgnore: true */ this.root, imagePath), bytes);

    return {
      imagePath,
      originalFilename: file.name
    };
  }

  async read(imagePath: string): Promise<Buffer> {
    return fs.readFile(path.join(/* turbopackIgnore: true */ this.root, path.basename(imagePath)));
  }
}

export const imageStorage = new LocalImageStorage(process.env.UPLOAD_DIR || "./uploads");
