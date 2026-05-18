import { afterEach, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import { LocalImageStorage } from "@/lib/local-storage";

const root = path.join(process.cwd(), "tmp-test-uploads");

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe("LocalImageStorage", () => {
  it("stores files with stable generated names", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([new Uint8Array([1, 2, 3])], "photo.JPG", { type: "image/jpeg" });

    const result = await storage.save(file, "WORK123");

    expect(result).toEqual({
      originalFilename: "photo.JPG",
      imagePath: "WORK123.jpg"
    });
    await expect(fs.readFile(path.join(root, "WORK123.jpg"))).resolves.toEqual(Buffer.from([1, 2, 3]));
  });

  it("rejects unsupported image types", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([new Uint8Array([1, 2, 3])], "photo.gif", { type: "image/gif" });

    await expect(storage.save(file, "WORK123")).rejects.toThrow("Unsupported image type");
  });

  it("reads only the basename of an image path", async () => {
    const storage = new LocalImageStorage(root);
    await fs.mkdir(root, { recursive: true });
    await fs.writeFile(path.join(root, "WORK123.png"), Buffer.from([4, 5, 6]));

    const result = await storage.read("../WORK123.png");

    expect(result).toEqual(Buffer.from([4, 5, 6]));
  });
});
