import { describe, expect, it } from "vitest";
import { signSessionValue, verifySessionValue } from "@/lib/auth";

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
});
