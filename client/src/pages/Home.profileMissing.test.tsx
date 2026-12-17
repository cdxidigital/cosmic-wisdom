import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { describe, expect, it, vi } from "vitest";

const mutation = { isPending: false, mutate: vi.fn() };

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock("@/const", () => ({ startLogin: vi.fn() }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ cosmic: { getMyProfile: { setData: vi.fn(), invalidate: vi.fn() }, getNatalChart: { setData: vi.fn(), invalidate: vi.fn() }, listFiles: { invalidate: vi.fn() }, listSavedItems: { invalidate: vi.fn() } } }),
    cosmic: {
      getMyProfile: { useQuery: () => ({ data: null }) },
      getNatalChart: { useQuery: () => ({ data: null }) },
      listSavedItems: { useQuery: () => ({ data: [] }) },
      listFiles: { useQuery: () => ({ data: [] }) },
      saveProfile: { useMutation: () => mutation },
      uploadProfileAsset: { useMutation: () => mutation },
      uploadTextReport: { useMutation: () => mutation },
      getFileDownloadUrl: { useMutation: () => mutation },
      calculateNatalChart: { useMutation: () => mutation },
      toggleSavedItem: { useMutation: () => mutation },
    },
  },
}));
vi.mock("wouter", async () => {
  const ReactModule = await import("react");
  return {
    Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => ReactModule.createElement("a", { href, ...props }, children),
  };
});

import Home from "./Home";
import { ThemeProvider } from "@/contexts/ThemeContext";

describe("Home profile-missing journey", () => {
  it("renders the real A–B–C start state without personal data", () => {
    const page = renderToStaticMarkup(<ThemeProvider switchable><Home /></ThemeProvider>);

    expect(page).toContain("One profile.");
    expect(page).toContain("Four ways in.");
    expect(page).toContain("CREATE MY PROFILE");
    expect(page).toContain("Natal Chart");
    expect(page).toContain("Numerology");
    expect(page).toContain("Tarot");
    expect(page).toContain("Palmistry");
    expect(page).not.toContain("Welcome back,");
  });

  it("keeps local account access, mobile menu semantics, and the visible wordmark consistent", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

    expect(source).toContain('window.location.href = "/account"');
    expect(source).toContain('aria-label={menuOpen ? "Close menu" : "Open menu"}');
    expect((source.match(/>COSMIC WISDOM</g) ?? []).length).toBeGreaterThanOrEqual(2);
  });

  it("uses a positional suffix for repeated natal reading labels", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

    expect(source).toContain('reading.sections.map((section, index)');
    expect(source).toContain('key={`${String(section.label ?? "PLACEMENT")}-${index}`}');
  });
});
