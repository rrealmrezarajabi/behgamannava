import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcrypt";

import prisma from "@/shared/db/prisma";
import { authorizeCredentials } from "./auth";

vi.mock("@/shared/db/prisma", () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

const findUniqueMock = vi.mocked(prisma.user.findUnique);

function makeUser(passwordHash: string) {
  return {
    id: "user-1",
    username: "admin",
    passwordHash,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };
}

describe("authorizeCredentials", () => {
  beforeEach(() => {
    findUniqueMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    null,
    undefined,
    {},
    { username: "", password: "secret" },
    { username: "admin", password: "" },
    { username: 123, password: "secret" },
  ])("returns null for invalid credentials without querying Prisma", async (input) => {
    await expect(authorizeCredentials(input)).resolves.toBeNull();
    expect(findUniqueMock).not.toHaveBeenCalled();
  });

  it("returns null for an unknown username without comparing a password", async () => {
    findUniqueMock.mockResolvedValue(null);
    const compareSpy = vi.spyOn(bcrypt, "compare");

    const result = await authorizeCredentials({
      username: "missing-user",
      password: "secret",
    });

    expect(result).toBeNull();
    expect(findUniqueMock).toHaveBeenCalledOnce();
    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        username: "missing-user",
      },
    });
    expect(compareSpy).not.toHaveBeenCalled();
  });

  it("returns null when bcrypt rejects the supplied password", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 4);
    findUniqueMock.mockResolvedValue(makeUser(passwordHash));

    const result = await authorizeCredentials({
      username: "admin",
      password: "wrong-password",
    });

    expect(result).toBeNull();
  });

  it("trims the username and returns only the public user identity for a valid password", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 4);
    findUniqueMock.mockResolvedValue(makeUser(passwordHash));

    const result = await authorizeCredentials({
      username: "  admin  ",
      password: "correct-password",
    });

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        username: "admin",
      },
    });
    expect(result).toEqual({
      id: "user-1",
      name: "admin",
    });
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("propagates an unexpected Prisma failure", async () => {
    const databaseError = new Error("database unavailable");
    findUniqueMock.mockRejectedValue(databaseError);

    await expect(
      authorizeCredentials({
        username: "admin",
        password: "secret",
      }),
    ).rejects.toBe(databaseError);
  });

  it("propagates an unexpected bcrypt failure", async () => {
    findUniqueMock.mockResolvedValue(makeUser("stored-hash"));
    const bcryptError = new Error("bcrypt unavailable");
    vi.spyOn(bcrypt, "compare").mockRejectedValue(bcryptError);

    await expect(
      authorizeCredentials({
        username: "admin",
        password: "secret",
      }),
    ).rejects.toBe(bcryptError);
  });
});
