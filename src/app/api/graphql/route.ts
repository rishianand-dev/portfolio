import { createSchema, createYoga } from "graphql-yoga";

import {
  getAdminSessionTokenFromRequest,
  getPortfolioState,
  isAdminSessionTokenValid,
  resetPortfolio,
  updateHero,
  updateSection,
  updateTheme,
  type SectionInput,
  type SiteSettings,
  type ThemeInput,
} from "@/lib/portfolio";

export const runtime = "nodejs";

type GraphQLContext = {
  request: Request;
};

function requireAdmin(request: Request) {
  const token = getAdminSessionTokenFromRequest(request);

  if (!isAdminSessionTokenValid(token)) {
    throw new Error("Unauthorized");
  }
}

const schema = createSchema({
  typeDefs: /* GraphQL */ `
    type ThemeSettings {
      background: String!
      foreground: String!
      accent: String!
      surface: String!
      muted: String!
      border: String!
    }

    type SiteSettings {
      siteName: String!
      heroTitle: String!
      heroSubtitle: String!
      heroDescription: String!
      primaryCtaLabel: String!
      primaryCtaHref: String!
      secondaryCtaLabel: String!
      secondaryCtaHref: String!
      background: String!
      foreground: String!
      accent: String!
      surface: String!
      muted: String!
      border: String!
      theme: ThemeSettings!
    }

    type Section {
      sectionKey: String!
      title: String!
      body: String!
      visible: Boolean!
      sortOrder: Int!
    }

    type PortfolioState {
      settings: SiteSettings!
      sections: [Section!]!
    }

    input ThemeInput {
      background: String!
      foreground: String!
      accent: String!
      surface: String!
      muted: String!
      border: String!
    }

    input HeroInput {
      siteName: String!
      heroTitle: String!
      heroSubtitle: String!
      heroDescription: String!
      primaryCtaLabel: String!
      primaryCtaHref: String!
      secondaryCtaLabel: String!
      secondaryCtaHref: String!
    }

    input SectionInput {
      title: String!
      body: String!
      visible: Boolean!
      sortOrder: Int!
    }

    type MutationResponse {
      ok: Boolean!
    }

    type Query {
      portfolio: PortfolioState!
      adminSession: Boolean!
    }

    type Mutation {
      updateTheme(input: ThemeInput!): ThemeSettings!
      updateHero(input: HeroInput!): SiteSettings!
      updateSection(sectionKey: String!, input: SectionInput!): Section!
      resetPortfolio: PortfolioState!
    }
  `,
  resolvers: {
    Query: {
      portfolio: async () => getPortfolioState(),
      adminSession: async (_: unknown, __: unknown, context: GraphQLContext) =>
        isAdminSessionTokenValid(getAdminSessionTokenFromRequest(context.request)),
    },
    SiteSettings: {
      theme: (parent: SiteSettings) => ({
        background: parent.background,
        foreground: parent.foreground,
        accent: parent.accent,
        surface: parent.surface,
        muted: parent.muted,
        border: parent.border,
      }),
    },
    Mutation: {
      updateTheme: async (_: unknown, args: { input: ThemeInput }, context: GraphQLContext) => {
        requireAdmin(context.request);

        return updateTheme(args.input);
      },
      updateHero: async (
        _: unknown,
        args: { input: Omit<SiteSettings, keyof ThemeInput> },
        context: GraphQLContext,
      ) => {
        requireAdmin(context.request);

        return updateHero(args.input);
      },
      updateSection: async (
        _: unknown,
        args: { sectionKey: string; input: SectionInput },
        context: GraphQLContext,
      ) => {
        requireAdmin(context.request);

        return updateSection(args.sectionKey, args.input);
      },
      resetPortfolio: async (_: unknown, __: unknown, context: GraphQLContext) => {
        requireAdmin(context.request);

        return resetPortfolio();
      },
    },
  },
});

const yoga = createYoga<GraphQLContext>({
  schema,
  graphqlEndpoint: "/api/graphql",
  context: async ({ request }) => ({ request }),
});

const handleRequest = yoga.handle.bind(yoga);

export function GET(request: Request) {
  return handleRequest({ request });
}

export function POST(request: Request) {
  return handleRequest({ request });
}
