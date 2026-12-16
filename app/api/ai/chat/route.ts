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
  ALLOWED_AI_MODEL_IDS,
  buildCodingSystemInstructions,
  DEFAULT_AI_MODEL_ID,
} from "@/lib/ai-models";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const chatBodySchema = z.object({
  id: z.string().max(120).optional(),
  messages: z.array(z.unknown()).min(1).max(120),
  model: z.string().max(80).optional(),
  pinnedContext: z.string().max(24_000).optional(),
  preset: z.string().max(40).optional(),
});

export async function POST(req: NextRequest) {
  const access = resolveAiRequestAccess(req);
  if (!access.ok) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status },
    );
  }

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
        error: "Invalid chat request parameters.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const requestedModel = (parsed.data.model ?? "").trim();
  const modelId = ALLOWED_AI_MODEL_IDS.has(requestedModel)
    ? requestedModel
    : DEFAULT_AI_MODEL_ID;

  // Preserve up to the 50 most recent turns so long coding threads remain within token bounds.
  const recentMessages = parsed.data.messages.slice(-50) as Omit<
    UIMessage,
    "id"
  >[];

  const instructions = buildCodingSystemInstructions(
    parsed.data.preset ?? "pair",
    parsed.data.pinnedContext,
  );

  try {
    const openai = createOpenAI({
      apiKey: access.apiKey,
    });

    const modelMessages = await convertToModelMessages(recentMessages);

    const result = streamText({
      model: openai(modelId),
      instructions,
      messages: modelMessages,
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
          return "OpenAI streaming error. Check your API key quota or model access.";
        },
      }),
    });
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Failed to start OpenAI response.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
