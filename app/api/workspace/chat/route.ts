import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAiRequestAccess } from "@/lib/ai-auth";
import {
  buildCodingSystemInstructions,
  buildGoogleThinkingConfig,
  resolveModelMeta,
} from "@/lib/ai-models";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const chatBodySchema = z.object({
  id: z.string().max(120).optional(),
  messages: z.array(z.unknown()).min(1).max(120),
  model: z.string().max(80).optional(),
  pinnedContext: z.string().max(24_000).optional(),
  preset: z.string().max(40).optional(),
  fastMode: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = chatBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid request parameters.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const modelMeta = resolveModelMeta(parsed.data.model);
  const access = resolveAiRequestAccess(req, modelMeta.provider);
  if (!access.ok) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status },
    );
  }

  // Preserve up to 50 recent turns cleanly across reloads without blowing token windows.
  const recentMessages = parsed.data.messages.slice(-50) as Omit<
    UIMessage,
    "id"
  >[];

  const instructions = buildCodingSystemInstructions(
    parsed.data.preset ?? "pair",
    parsed.data.pinnedContext,
  );

  try {
    const model =
      modelMeta.provider === "gemini"
        ? createGoogleGenerativeAI({ apiKey: access.apiKey })(modelMeta.id)
        : createOpenAI({ apiKey: access.apiKey })(modelMeta.id);

    const modelMessages = await convertToModelMessages(recentMessages);

    const fastMode = parsed.data.fastMode ?? true;
    const providerOptions =
      modelMeta.provider === "gemini"
        ? {
            google: {
              thinkingConfig: buildGoogleThinkingConfig(modelMeta.id, fastMode),
            },
          }
        : undefined;

    const result = streamText({
      model,
      instructions,
      messages: modelMessages,
      providerOptions: providerOptions as Parameters<typeof streamText>[0]["providerOptions"],
      abortSignal: req.signal,
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        sendReasoning: true,
        onError: (err) => {
          if (err instanceof Error && err.message) {
            return err.message;
          }
          return "Provider request failed. Verify API key quota or model permissions.";
        },
      }),
    });
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Failed to process workspace request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
