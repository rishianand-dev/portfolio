"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";

import type { PortfolioState, ThemeSettings } from "@/lib/portfolio";

type Props = {
  initialAuthenticated: boolean;
  initialPortfolio: PortfolioState;
};

type SectionDraft = PortfolioState["sections"][number];

type ToastState = {
  kind: "idle" | "success" | "error";
  message: string;
};

const emptyToast: ToastState = { kind: "idle", message: "" };

async function jsonRequest(url: string, body?: unknown) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    message?: string;
    errors?: Array<{ message?: string }>;
  };

  if (!response.ok) {
    const errorMessage = payload.message ?? payload.errors?.[0]?.message ?? "Request failed.";

    throw new Error(errorMessage);
  }

  return payload;
}

async function graphqlRequest<T>(query: string, variables?: Record<string, unknown>) {
  const response = await fetch("/api/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await response.json()) as {
    data?: T;
    errors?: Array<{ message?: string }>;
  };

  if (!response.ok || payload.errors?.length) {
    throw new Error(payload.errors?.[0]?.message ?? "GraphQL request failed.");
  }

  return payload.data as T;
}

export default function AdminDashboard({ initialAuthenticated, initialPortfolio }: Props) {
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const [isPending] = useTransition();

  const themeForm = useMemo(() => ({ ...portfolio.settings }), [portfolio.settings]);

  async function refreshPortfolio() {
    const data = await graphqlRequest<{
      portfolio: PortfolioState;
    }>(`query Portfolio {
      portfolio {
        settings {
          siteName
          heroTitle
          heroSubtitle
          heroDescription
          primaryCtaLabel
          primaryCtaHref
          secondaryCtaLabel
          secondaryCtaHref
          background
          foreground
          accent
          surface
          muted
          border
        }
        sections {
          sectionKey
          title
          body
          visible
          sortOrder
        }
      }
    }`);

    setPortfolio(data.portfolio);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await jsonRequest("/api/admin/login", { password });
      setPassword("");
      setIsAuthenticated(true);
      setToast({ kind: "success", message: "Admin access granted." });
      await refreshPortfolio();
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Login failed." });
    }
  }

  async function handleLogout() {
    try {
      await jsonRequest("/api/admin/logout", {});
      setIsAuthenticated(false);
      setToast({ kind: "success", message: "Signed out." });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Logout failed." });
    }
  }

  async function saveTheme(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const input = {
      background: String(form.get("background") ?? ""),
      foreground: String(form.get("foreground") ?? ""),
      accent: String(form.get("accent") ?? ""),
      surface: String(form.get("surface") ?? ""),
      muted: String(form.get("muted") ?? ""),
      border: String(form.get("border") ?? ""),
    };

    try {
      const data = await graphqlRequest<{ updateTheme: ThemeSettings }>(
        `mutation UpdateTheme($input: ThemeInput!) {
          updateTheme(input: $input) {
            background
            foreground
            accent
            surface
            muted
            border
          }
        }`,
        { input },
      );

      setPortfolio((current) => ({
        ...current,
        settings: {
          ...current.settings,
          ...data.updateTheme,
        },
      }));
      setToast({ kind: "success", message: "Theme saved." });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Theme save failed." });
    }
  }

  async function saveHero(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const input = {
      siteName: String(form.get("siteName") ?? ""),
      heroTitle: String(form.get("heroTitle") ?? ""),
      heroSubtitle: String(form.get("heroSubtitle") ?? ""),
      heroDescription: String(form.get("heroDescription") ?? ""),
      primaryCtaLabel: String(form.get("primaryCtaLabel") ?? ""),
      primaryCtaHref: String(form.get("primaryCtaHref") ?? ""),
      secondaryCtaLabel: String(form.get("secondaryCtaLabel") ?? ""),
      secondaryCtaHref: String(form.get("secondaryCtaHref") ?? ""),
    };

    try {
      const data = await graphqlRequest<{ updateHero: PortfolioState["settings"] }>(
        `mutation UpdateHero($input: HeroInput!) {
          updateHero(input: $input) {
            siteName
            heroTitle
            heroSubtitle
            heroDescription
            primaryCtaLabel
            primaryCtaHref
            secondaryCtaLabel
            secondaryCtaHref
            background
            foreground
            accent
            surface
            muted
            border
          }
        }`,
        { input },
      );

      setPortfolio((current) => ({
        ...current,
        settings: data.updateHero,
      }));
      setToast({ kind: "success", message: "Hero copy saved." });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Hero save failed." });
    }
  }

  async function saveSection(section: SectionDraft, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const input = {
      title: String(form.get("title") ?? ""),
      body: String(form.get("body") ?? ""),
      visible: form.get("visible") === "on",
      sortOrder: Number(form.get("sortOrder") ?? 0),
    };

    try {
      const data = await graphqlRequest<{ updateSection: SectionDraft }>(
        `mutation UpdateSection($sectionKey: String!, $input: SectionInput!) {
          updateSection(sectionKey: $sectionKey, input: $input) {
            sectionKey
            title
            body
            visible
            sortOrder
          }
        }`,
        { sectionKey: section.sectionKey, input },
      );

      setPortfolio((current) => ({
        ...current,
        sections: current.sections.map((currentSection) =>
          currentSection.sectionKey === section.sectionKey ? data.updateSection : currentSection,
        ),
      }));
      setToast({ kind: "success", message: `${section.title} saved.` });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Section save failed." });
    }
  }

  async function resetPortfolioState() {
    try {
      const data = await graphqlRequest<{ resetPortfolio: PortfolioState }>(`mutation ResetPortfolio {
        resetPortfolio {
          settings {
            siteName
            heroTitle
            heroSubtitle
            heroDescription
            primaryCtaLabel
            primaryCtaHref
            secondaryCtaLabel
            secondaryCtaHref
            background
            foreground
            accent
            surface
            muted
            border
          }
          sections {
            sectionKey
            title
            body
            visible
            sortOrder
          }
        }
      }`);

      setPortfolio(data.resetPortfolio);
      setToast({ kind: "success", message: "Portfolio reset to defaults." });
    } catch (error) {
      setToast({ kind: "error", message: error instanceof Error ? error.message : "Reset failed." });
    }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-[var(--muted)]">Admin Control</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Portfolio manager</h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                Control the theme, the hero copy, and which content sections appear on the public site.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isAuthenticated ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10 text-white/70"
                }`}
              >
                {isAuthenticated ? "Authenticated" : "Locked"}
              </span>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                >
                  Sign out
                </button>
              ) : null}
            </div>
          </div>

          {toast.kind !== "idle" ? (
            <p
              className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                toast.kind === "success" ? "bg-emerald-400/15 text-emerald-100" : "bg-rose-400/15 text-rose-100"
              }`}
            >
              {toast.message}
            </p>
          ) : null}
        </section>

        {!isAuthenticated ? (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[2rem] border border-white/10 bg-[var(--surface)] p-6">
              <p className="text-sm uppercase tracking-[0.35em] text-[var(--muted)]">Access</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Sign in to manage the site</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                Use the admin password from your environment variables to unlock editing.
              </p>
            </div>

            <form
              onSubmit={(event) => void handleLogin(event)}
              className="rounded-[2rem] border border-white/10 bg-white/5 p-6"
            >
              <label className="mb-2 block text-sm font-medium text-white/80" htmlFor="password">
                Admin password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                placeholder="Enter the admin password"
              />
              <button
                type="submit"
                disabled={isPending}
                className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Signing in..." : "Unlock admin"}
              </button>
            </form>
          </section>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-[2rem] border border-white/10 bg-[var(--surface)] p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-[var(--muted)]">Theme</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Visual controls</h2>
                </div>
                <button
                  type="button"
                  onClick={() => void resetPortfolioState()}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:border-white/25 hover:bg-white/10"
                >
                  Reset defaults
                </button>
              </div>

              <form onSubmit={(event) => void saveTheme(event)} className="mt-6 grid gap-4 sm:grid-cols-2">
                {(["background", "foreground", "accent", "surface", "muted", "border"] as const).map((key) => (
                  <label key={key} className="space-y-2 text-sm font-medium text-white/80">
                    <span className="block capitalize">{key}</span>
                    <input
                      name={key}
                      type="text"
                      defaultValue={themeForm[key]}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 font-mono text-sm text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                ))}

                <button
                  type="submit"
                  className="sm:col-span-2 rounded-2xl bg-[var(--accent)] px-4 py-3 font-semibold text-black transition hover:opacity-90"
                >
                  Save theme
                </button>
              </form>

              <form onSubmit={(event) => void saveHero(event)} className="mt-8 grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Site name</span>
                    <input
                      name="siteName"
                      defaultValue={portfolio.settings.siteName}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Hero title</span>
                    <input
                      name="heroTitle"
                      defaultValue={portfolio.settings.heroTitle}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                </div>
                <label className="space-y-2 text-sm font-medium text-white/80">
                  <span>Hero subtitle</span>
                  <input
                    name="heroSubtitle"
                    defaultValue={portfolio.settings.heroSubtitle}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-white/80">
                  <span>Hero description</span>
                  <textarea
                    name="heroDescription"
                    defaultValue={portfolio.settings.heroDescription}
                    rows={4}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Primary CTA label</span>
                    <input
                      name="primaryCtaLabel"
                      defaultValue={portfolio.settings.primaryCtaLabel}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Primary CTA href</span>
                    <input
                      name="primaryCtaHref"
                      defaultValue={portfolio.settings.primaryCtaHref}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Secondary CTA label</span>
                    <input
                      name="secondaryCtaLabel"
                      defaultValue={portfolio.settings.secondaryCtaLabel}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-white/80">
                    <span>Secondary CTA href</span>
                    <input
                      name="secondaryCtaHref"
                      defaultValue={portfolio.settings.secondaryCtaHref}
                      className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-2xl bg-white px-4 py-3 font-semibold text-black transition hover:bg-white/90"
                >
                  Save hero copy
                </button>
              </form>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-[var(--surface)] p-6">
              <p className="text-sm uppercase tracking-[0.35em] text-[var(--muted)]">Content</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Visible sections</h2>
              <div className="mt-6 grid gap-5">
                {portfolio.sections.map((section) => (
                  <form
                    key={section.sectionKey}
                    onSubmit={(event) => void saveSection(section, event)}
                    className="rounded-3xl border border-white/10 bg-black/20 p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">{section.sectionKey}</p>
                        <h3 className="mt-1 text-xl font-semibold text-white">{section.title}</h3>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-white/80">
                        <input
                          name="visible"
                          type="checkbox"
                          defaultChecked={section.visible}
                          className="h-4 w-4 rounded border-white/20 bg-transparent text-[var(--accent)]"
                        />
                        Visible
                      </label>
                    </div>

                    <div className="mt-4 grid gap-4">
                      <label className="space-y-2 text-sm font-medium text-white/80">
                        <span>Title</span>
                        <input
                          name="title"
                          defaultValue={section.title}
                          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-white/80">
                        <span>Body</span>
                        <textarea
                          name="body"
                          defaultValue={section.body}
                          rows={4}
                          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-white/80">
                        <span>Sort order</span>
                        <input
                          name="sortOrder"
                          type="number"
                          defaultValue={section.sortOrder}
                          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="mt-4 rounded-2xl bg-[var(--accent)] px-4 py-3 font-semibold text-black transition hover:opacity-90"
                    >
                      Save section
                    </button>
                  </form>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
