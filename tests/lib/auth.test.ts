import { beforeEach, describe, expect, it, vi } from "vitest";
import { ADMIN_SESSION_COOKIE, requireAdmin, signSessionValue, verifySessionValue } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

vi.mock("@/lib/db", () => ({
  prisma: {
    administrator: {
      findUnique: vi.fn()
    }
  }
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn()
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  })
}));

const findAdministrator = vi.mocked(prisma.administrator.findUnique);
const getCookies = vi.mocked(cookies);
const redirectTo = vi.mocked(redirect);

describe("administrator session signing", () => {
  it("round trips a signed administrator session value", () => {
    const secret = "secret-123456789012345678901234";
    const signed = signSessionValue("admin-1", secret);

    expect(verifySessionValue(signed, secret)).toBe("admin-1");
  });

  it("returns null for a tampered signed value", () => {
    const secret = "secret-123456789012345678901234";
    const signed = signSessionValue("admin-1", secret);
    const tampered = signed.replace("admin-1", "admin-2");

    expect(verifySessionValue(tampered, secret)).toBeNull();
  });

  it("returns null when the session value has no separator", () => {
    const secret = "secret-123456789012345678901234";

    expect(verifySessionValue("admin-1", secret)).toBeNull();
  });

  it("returns null when the session value has a malformed separator", () => {
    const secret = "secret-123456789012345678901234";

    expect(verifySessionValue(".signature", secret)).toBeNull();
    expect(verifySessionValue("admin-1.", secret)).toBeNull();
  });

  it("returns null for invalid base64url or non-matching signatures", () => {
    const secret = "secret-123456789012345678901234";

    expect(verifySessionValue("admin-1.not valid base64", secret)).toBeNull();
    expect(verifySessionValue("admin-1.invalidsignature", secret)).toBeNull();
  });

  it("returns null for a wrong signature length without throwing", () => {
    const secret = "secret-123456789012345678901234";

    expect(() => verifySessionValue("admin-1.abc", secret)).not.toThrow();
    expect(verifySessionValue("admin-1.abc", secret)).toBeNull();
  });

  it("does not allow extra separators in the admin id or signature", () => {
    const secret = "secret-123456789012345678901234";
    const signed = signSessionValue("admin-1", secret);
    const signedWithSeparatorInAdminId = signSessionValue("team.admin-1", secret);

    expect(verifySessionValue(`${signed}.extra`, secret)).toBeNull();
    expect(verifySessionValue(`team.${signed}`, secret)).toBeNull();
    expect(verifySessionValue(signedWithSeparatorInAdminId, secret)).toBeNull();
  });

  it("throws clearly when signing or verifying with a too-short secret", () => {
    const shortSecret = "too-short";

    expect(() => signSessionValue("admin-1", shortSecret)).toThrow(
      "SESSION_SECRET must be at least 24 characters"
    );
    expect(() => verifySessionValue("admin-1.signature", shortSecret)).toThrow(
      "SESSION_SECRET must be at least 24 characters"
    );
  });
});

describe("requireAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SESSION_SECRET = "secret-123456789012345678901234";
  });

  it("returns the signed administrator id after verifying the administrator exists", async () => {
    const setCookie = vi.fn();
    getCookies.mockResolvedValue({
      get: vi.fn(() => ({
        value: signSessionValue("admin-1")
      })),
      set: setCookie
    } as never);
    findAdministrator.mockResolvedValue({ id: "admin-1" } as never);

    await expect(requireAdmin()).resolves.toBe("admin-1");

    expect(findAdministrator).toHaveBeenCalledWith({
      where: { id: "admin-1" },
      select: { id: true }
    });
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("clears the session and redirects when the signed administrator no longer exists", async () => {
    const setCookie = vi.fn();
    getCookies.mockResolvedValue({
      get: vi.fn(() => ({
        value: signSessionValue("admin-1")
      })),
      set: setCookie
    } as never);
    findAdministrator.mockResolvedValue(null);

    await expect(requireAdmin()).rejects.toThrow("redirect:/admin/login");

    expect(setCookie).toHaveBeenCalledWith(
      ADMIN_SESSION_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0 })
    );
    expect(redirectTo).toHaveBeenCalledWith("/admin/login");
  });
});
