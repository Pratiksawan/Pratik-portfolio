import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  AI_SESSION_COOKIE,
  AI_SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getAiAuthStatus,
  verifyPasscode,
} from "@/lib/ai-auth";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  passcode: z.string().min(1).max(200),
});

export async function GET(req: NextRequest) {
  return NextResponse.json(getAiAuthStatus(req), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  try {
    const status = getAiAuthStatus(req);
    if (!status.passcodeRequired) {
      return NextResponse.json(
        {
          error:
            "AI_STUDIO_PASSCODE is not set on this deployment. Switch to Session OpenAI Key (BYOK) mode below or set AI_STUDIO_PASSCODE in Vercel Preview environment variables.",
        },
        { status: 400 },
      );
    }

    const json: unknown = await req.json();
    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Passcode is required." },
        { status: 400 },
      );
    }

    if (!verifyPasscode(parsed.data.passcode)) {
      return NextResponse.json(
        { error: "Incorrect passcode. Please try again." },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: "Unable to create session token." },
        { status: 500 },
      );
    }

    const res = NextResponse.json(
      { ...getAiAuthStatus(req), unlocked: true },
      { headers: { "Cache-Control": "no-store" } },
    );

    res.cookies.set({
      name: AI_SESSION_COOKIE,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: AI_SESSION_MAX_AGE_SECONDS,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid login payload." },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json(
    { unlocked: false },
    { headers: { "Cache-Control": "no-store" } },
  );

  res.cookies.set({
    name: AI_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return res;
}
