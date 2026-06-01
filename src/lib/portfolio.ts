import crypto from "node:crypto";

import { Pool } from "pg";

export type ThemeSettings = {
  background: string;
  foreground: string;
  accent: string;
  surface: string;
  muted: string;
  border: string;
};

export type SiteSettings = ThemeSettings & {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
};

export type SectionRecord = {
  sectionKey: string;
  title: string;
  body: string;
  visible: boolean;
  sortOrder: number;
};

export type PortfolioState = {
  settings: SiteSettings;
  sections: SectionRecord[];
};

export type SectionInput = {
  title: string;
  body: string;
  visible: boolean;
  sortOrder: number;
};

export type ThemeInput = ThemeSettings;

const defaultSettings: SiteSettings = {
  siteName: "Rishi Anand",
  heroTitle:
    "Designing portfolio experiences that feel direct, polished, and easy to manage.",
  heroSubtitle:
    "Full-stack portfolio with a single admin panel for theme and visibility controls.",
  heroDescription:
    "This site is powered by PostgreSQL and GraphQL so content changes stay structured, persistent, and easy to evolve.",
  primaryCtaLabel: "View Work",
  primaryCtaHref: "#content",
  secondaryCtaLabel: "Admin Panel",
  secondaryCtaHref: "/admin",
  background: "#07111f",
  foreground: "#f5f3ef",
  accent: "#ffb86b",
  surface: "#0f1b2f",
  muted: "#8ea0b9",
  border: "rgba(255, 255, 255, 0.12)",
};

const defaultSections: SectionRecord[] = [
  {
    sectionKey: "about",
    title: "About",
    body:
      "I build thoughtful frontends and dependable backends, with a bias toward clear hierarchy, stable systems, and quick iteration.",
    visible: true,
    sortOrder: 1,
  },
  {
    sectionKey: "projects",
    title: "Featured Work",
    body:
      "A portfolio should surface the strongest work fast. Use the admin panel to show or hide this section as your priorities change.",
    visible: true,
    sortOrder: 2,
  },
  {
    sectionKey: "contact",
    title: "Contact",
    body:
      "The contact block stays editable from the admin control so you can refresh links, email details, or call-to-action copy whenever needed.",
    visible: true,
    sortOrder: 3,
  },
];

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS portfolio_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    site_name TEXT NOT NULL,
    hero_title TEXT NOT NULL,
    hero_subtitle TEXT NOT NULL,
    hero_description TEXT NOT NULL,
    primary_cta_label TEXT NOT NULL,
    primary_cta_href TEXT NOT NULL,
    secondary_cta_label TEXT NOT NULL,
    secondary_cta_href TEXT NOT NULL,
    background TEXT NOT NULL,
    foreground TEXT NOT NULL,
    accent TEXT NOT NULL,
    surface TEXT NOT NULL,
    muted TEXT NOT NULL,
    border TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS portfolio_sections (
    section_key TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    visible BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
];

let schemaReady: Promise<void> | null = null;

function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to connect to PostgreSQL.");
  }

  return databaseUrl;
}

function createPool() {
  return new Pool({
    connectionString: getDatabaseUrl(),
    ssl:
      process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : undefined,
  });
}

const globalForPool = globalThis as typeof globalThis & {
  portfolioPool?: Pool;
};

function getPool() {
  if (!globalForPool.portfolioPool) {
    globalForPool.portfolioPool = createPool();
  }

  return globalForPool.portfolioPool;
}

function parseSiteSettings(row: Record<string, unknown>): SiteSettings {
  return {
    siteName: String(row.site_name),
    heroTitle: String(row.hero_title),
    heroSubtitle: String(row.hero_subtitle),
    heroDescription: String(row.hero_description),
    primaryCtaLabel: String(row.primary_cta_label),
    primaryCtaHref: String(row.primary_cta_href),
    secondaryCtaLabel: String(row.secondary_cta_label),
    secondaryCtaHref: String(row.secondary_cta_href),
    background: String(row.background),
    foreground: String(row.foreground),
    accent: String(row.accent),
    surface: String(row.surface),
    muted: String(row.muted),
    border: String(row.border),
  };
}

function parseSection(row: Record<string, unknown>): SectionRecord {
  return {
    sectionKey: String(row.section_key),
    title: String(row.title),
    body: String(row.body),
    visible: Boolean(row.visible),
    sortOrder: Number(row.sort_order),
  };
}

export async function ensureSchema() {
  const pool = getPool();

  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of schemaStatements) {
        await pool.query(statement);
      }

      const settingsCount = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM portfolio_settings",
      );

      if (Number(settingsCount.rows[0]?.count ?? 0) === 0) {
        await pool.query(
          `INSERT INTO portfolio_settings (
            id, site_name, hero_title, hero_subtitle, hero_description,
            primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
            background, foreground, accent, surface, muted, border
          ) VALUES (
            1, $1, $2, $3, $4,
            $5, $6, $7, $8,
            $9, $10, $11, $12, $13, $14
          )`,
          [
            defaultSettings.siteName,
            defaultSettings.heroTitle,
            defaultSettings.heroSubtitle,
            defaultSettings.heroDescription,
            defaultSettings.primaryCtaLabel,
            defaultSettings.primaryCtaHref,
            defaultSettings.secondaryCtaLabel,
            defaultSettings.secondaryCtaHref,
            defaultSettings.background,
            defaultSettings.foreground,
            defaultSettings.accent,
            defaultSettings.surface,
            defaultSettings.muted,
            defaultSettings.border,
          ],
        );
      }

      const sectionsCount = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM portfolio_sections",
      );

      if (Number(sectionsCount.rows[0]?.count ?? 0) === 0) {
        for (const section of defaultSections) {
          await pool.query(
            `INSERT INTO portfolio_sections (section_key, title, body, visible, sort_order)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              section.sectionKey,
              section.title,
              section.body,
              section.visible,
              section.sortOrder,
            ],
          );
        }
      }
    })();
  }

  return schemaReady;
}

export async function getPortfolioState(): Promise<PortfolioState> {
  const pool = getPool();

  await ensureSchema();

  const settingsResult = await pool.query(
    `SELECT site_name, hero_title, hero_subtitle, hero_description,
      primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
      background, foreground, accent, surface, muted, border
     FROM portfolio_settings
     WHERE id = 1`,
  );

  const sectionResult = await pool.query(
    `SELECT section_key, title, body, visible, sort_order
     FROM portfolio_sections
     ORDER BY sort_order ASC, section_key ASC`,
  );

  return {
    settings: parseSiteSettings(settingsResult.rows[0] ?? defaultSettings),
    sections: sectionResult.rows.map(parseSection),
  };
}

export async function updateTheme(theme: ThemeInput) {
  const pool = getPool();

  await ensureSchema();

  const result = await pool.query(
    `UPDATE portfolio_settings
     SET background = $1,
         foreground = $2,
         accent = $3,
         surface = $4,
         muted = $5,
         border = $6,
         updated_at = NOW()
     WHERE id = 1
     RETURNING background, foreground, accent, surface, muted, border`,
    [
      theme.background,
      theme.foreground,
      theme.accent,
      theme.surface,
      theme.muted,
      theme.border,
    ],
  );

  const row = result.rows[0] ?? theme;

  return {
    background: String(row.background),
    foreground: String(row.foreground),
    accent: String(row.accent),
    surface: String(row.surface),
    muted: String(row.muted),
    border: String(row.border),
  } satisfies ThemeSettings;
}

export async function updateHero(
  copy: Pick<
    SiteSettings,
    | "siteName"
    | "heroTitle"
    | "heroSubtitle"
    | "heroDescription"
    | "primaryCtaLabel"
    | "primaryCtaHref"
    | "secondaryCtaLabel"
    | "secondaryCtaHref"
  >,
) {
  const pool = getPool();

  await ensureSchema();

  await pool.query(
    `UPDATE portfolio_settings
     SET site_name = $1,
         hero_title = $2,
         hero_subtitle = $3,
         hero_description = $4,
         primary_cta_label = $5,
         primary_cta_href = $6,
         secondary_cta_label = $7,
         secondary_cta_href = $8,
         updated_at = NOW()
     WHERE id = 1`,
    [
      copy.siteName,
      copy.heroTitle,
      copy.heroSubtitle,
      copy.heroDescription,
      copy.primaryCtaLabel,
      copy.primaryCtaHref,
      copy.secondaryCtaLabel,
      copy.secondaryCtaHref,
    ],
  );

  return copy;
}

export async function updateSection(sectionKey: string, input: SectionInput) {
  const pool = getPool();

  await ensureSchema();

  const result = await pool.query(
    `UPDATE portfolio_sections
     SET title = $2,
         body = $3,
         visible = $4,
         sort_order = $5,
         updated_at = NOW()
     WHERE section_key = $1
     RETURNING section_key, title, body, visible, sort_order`,
    [sectionKey, input.title, input.body, input.visible, input.sortOrder],
  );

  const row = result.rows[0];

  if (!row) {
    throw new Error(`Section \"${sectionKey}\" was not found.`);
  }

  return parseSection(row);
}

export async function resetPortfolio() {
  const pool = getPool();

  await ensureSchema();

  await pool.query("DELETE FROM portfolio_sections");
  await pool.query("DELETE FROM portfolio_settings");

  await pool.query(
    `INSERT INTO portfolio_settings (
      id, site_name, hero_title, hero_subtitle, hero_description,
      primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
      background, foreground, accent, surface, muted, border
    ) VALUES (
      1, $1, $2, $3, $4,
      $5, $6, $7, $8,
      $9, $10, $11, $12, $13, $14
    )`,
    [
      defaultSettings.siteName,
      defaultSettings.heroTitle,
      defaultSettings.heroSubtitle,
      defaultSettings.heroDescription,
      defaultSettings.primaryCtaLabel,
      defaultSettings.primaryCtaHref,
      defaultSettings.secondaryCtaLabel,
      defaultSettings.secondaryCtaHref,
      defaultSettings.background,
      defaultSettings.foreground,
      defaultSettings.accent,
      defaultSettings.surface,
      defaultSettings.muted,
      defaultSettings.border,
    ],
  );

  for (const section of defaultSections) {
    await pool.query(
      `INSERT INTO portfolio_sections (section_key, title, body, visible, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        section.sectionKey,
        section.title,
        section.body,
        section.visible,
        section.sortOrder,
      ],
    );
  }

  return getPortfolioState();
}

const adminSessionSecret =
  process.env.ADMIN_SESSION_SECRET ?? "portfolio-dev-session-secret";

export const adminCookieName = "portfolio_admin_session";

export function createAdminSessionToken() {
  const issuedAt = Date.now().toString();
  const signature = crypto
    .createHmac("sha256", adminSessionSecret)
    .update(issuedAt)
    .digest("hex");

  return `${issuedAt}.${signature}`;
}

export function isAdminSessionTokenValid(token: string | undefined | null) {
  if (!token) {
    return false;
  }

  const [issuedAt, signature] = token.split(".");

  if (!issuedAt || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", adminSessionSecret)
    .update(issuedAt)
    .digest("hex");

  if (signature !== expectedSignature) {
    return false;
  }

  const ageInMs = Date.now() - Number(issuedAt);
  const maxAgeInMs = 1000 * 60 * 60 * 24 * 7;

  return Number.isFinite(ageInMs) && ageInMs >= 0 && ageInMs <= maxAgeInMs;
}

export function getAdminSessionTokenFromRequest(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";

  return cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${adminCookieName}=`))
    ?.split("=")
    .slice(1)
    .join("=");
}

export function buildSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
