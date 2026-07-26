import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

import { config, proxy } from "@/proxy";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn((handler: unknown) => handler),
}));

vi.mock("next/server", () => ({
  NextResponse: {
    next: vi.fn(() => new Response(null, { status: 200 })),
    redirect: vi.fn(
      (url: URL) =>
        new Response(null, {
          status: 307,
          headers: {
            location: url.toString(),
          },
        }),
    ),
  },
}));

type ProxyRequest = {
  nextUrl: URL;
  url: string;
  auth: null | {
    user: {
      id: string;
      name: string;
    };
  };
};

const nextMock = vi.mocked(NextResponse.next);
const redirectMock = vi.mocked(NextResponse.redirect);
const runProxy = proxy as unknown as (
  request: ProxyRequest,
) => Response | Promise<Response>;

function makeRequest(pathname: string, authenticated = false): ProxyRequest {
  const url = new URL(pathname, "https://example.test");

  return {
    nextUrl: url,
    url: url.toString(),
    auth: authenticated
      ? {
          user: {
            id: "user-1",
            name: "admin",
          },
        }
      : null,
  };
}

describe("authentication proxy", () => {
  beforeEach(() => {
    nextMock.mockClear();
    redirectMock.mockClear();
  });

  it("matches the login page and all admin routes", () => {
    expect(config).toEqual({
      matcher: ["/admin/:path*", "/login"],
    });
  });

  it("allows a guest to view the login page", async () => {
    const response = await runProxy(makeRequest("/login"));

    expect(response.status).toBe(200);
    expect(nextMock).toHaveBeenCalledOnce();
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects an authenticated user from login to the admin dashboard", async () => {
    const response = await runProxy(makeRequest("/login", true));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://example.test/admin",
    );
    expect(redirectMock).toHaveBeenCalledOnce();
    expect(redirectMock).toHaveBeenCalledWith(
      new URL("https://example.test/admin"),
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it.each(["/admin", "/admin/products", "/admin/messages/archived"])(
    "redirects a guest from %s to login",
    async (pathname) => {
      const response = await runProxy(makeRequest(pathname));

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "https://example.test/login",
      );
      expect(redirectMock).toHaveBeenCalledOnce();
      expect(redirectMock).toHaveBeenCalledWith(
        new URL("https://example.test/login"),
      );
      expect(nextMock).not.toHaveBeenCalled();
    },
  );

  it.each(["/admin", "/admin/products", "/admin/services"])(
    "allows an authenticated user to access %s",
    async (pathname) => {
      const response = await runProxy(makeRequest(pathname, true));

      expect(response.status).toBe(200);
      expect(nextMock).toHaveBeenCalledOnce();
      expect(redirectMock).not.toHaveBeenCalled();
    },
  );
});
