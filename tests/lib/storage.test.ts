import { afterEach, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import { isMissingImageFileError } from "@/app/api/images/[id]/route";
import { LocalImageStorage } from "@/lib/local-storage";

const root = path.join(process.cwd(), "tmp-test-uploads");
const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe("LocalImageStorage", () => {
  it("stores files with stable generated names", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([jpegBytes], "photo.JPG", { type: "image/jpeg" });

    const result = await storage.save(file, "WORK123");

    expect(result).toEqual({
      originalFilename: "photo.JPG",
      imagePath: "WORK123.jpg"
    });
    await expect(fs.readFile(path.join(root, "WORK123.jpg"))).resolves.toEqual(Buffer.from(jpegBytes));
  });

  it("rejects duplicate work codes without overwriting existing bytes", async () => {
    const storage = new LocalImageStorage(root);

    await storage.save(new File([jpegBytes], "first.JPG", { type: "image/jpeg" }), "WORK123");
    await expect(
      storage.save(new File([new Uint8Array([0xff, 0xd8, 0xff, 9, 9, 9])], "second.JPG", { type: "image/jpeg" }), "WORK123")
    ).rejects.toMatchObject({ code: "EEXIST" });

    await expect(fs.readFile(path.join(root, "WORK123.jpg"))).resolves.toEqual(Buffer.from(jpegBytes));
  });

  it("rejects unsupported image types", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([new Uint8Array([1, 2, 3])], "photo.gif", { type: "image/gif" });

    await expect(storage.save(file, "WORK123")).rejects.toThrow("Unsupported image type");
  });

  it("rejects files with spoofed image MIME types", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([new Uint8Array([1, 2, 3])], "photo.JPG", { type: "image/jpeg" });

    await expect(storage.save(file, "WORK123")).rejects.toThrow("Invalid image content");
  });

  it("rejects unsafe work codes", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([jpegBytes], "photo.JPG", { type: "image/jpeg" });

    await expect(storage.save(file, "../outside")).rejects.toThrow("Invalid work code");
    await expect(storage.save(file, "nested/path")).rejects.toThrow("Invalid work code");
    await expect(storage.save(file, "")).rejects.toThrow("Invalid work code");
  });

  it("reads only the basename of an image path", async () => {
    const storage = new LocalImageStorage(root);
    await fs.mkdir(root, { recursive: true });
    await fs.writeFile(path.join(root, "WORK123.png"), Buffer.from([4, 5, 6]));

    const result = await storage.read("../WORK123.png");

    expect(result).toEqual(Buffer.from([4, 5, 6]));
  });

  it("deletes stored files by basename", async () => {
    const storage = new LocalImageStorage(root);
    await fs.mkdir(root, { recursive: true });
    await fs.writeFile(path.join(root, "WORK123.jpg"), Buffer.from([1, 2, 3]));

    await storage.delete("../WORK123.jpg");

    await expect(fs.stat(path.join(root, "WORK123.jpg"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("ignores missing files during delete", async () => {
    const storage = new LocalImageStorage(root);

    await expect(storage.delete("missing.jpg")).resolves.toBeUndefined();
  });
});

describe("isMissingImageFileError", () => {
  it("identifies missing file errors", () => {
    const error = Object.assign(new Error("missing"), { code: "ENOENT" });

    expect(isMissingImageFileError(error)).toBe(true);
  });

  it("does not classify unexpected errors as missing files", () => {
    const error = Object.assign(new Error("permission denied"), { code: "EACCES" });

    expect(isMissingImageFileError(error)).toBe(false);
  });
});
