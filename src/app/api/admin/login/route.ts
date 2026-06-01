import { NextResponse } from "next/server";

import {
  adminCookieName,
  buildSessionCookieOptions,
  createAdminSessionToken,
} from "@/lib/portfolio";

export async function POST(request: Request) {
  const { password } = (await request.json().catch(() => ({}))) as {
    password?: string;
  };

  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { ok: false, message: "Invalid admin password." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    adminCookieName,
    createAdminSessionToken(),
    buildSessionCookieOptions(),
  );

  return response;
}
