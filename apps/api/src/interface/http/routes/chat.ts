import type { Router as ExpressRouter, Request, Response } from "express";
import { Router } from "express";
import { type ModelMessage, streamText } from "ai";
import { createTools } from "@repo/ai/tools";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { env } from "@/config/env";

const router: ExpressRouter = Router();

const openrouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
});

interface MessagePart {
  type: string;
  text?: string;
  toolCallId?: string;
  toolName?: string;
  args?: any;
  result?: any;
}

interface UIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  parts: MessagePart[];
}

router.post("/", async (req: Request, res: Response) => {
  try {
    const { messages }: { messages: UIMessage[] } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Messages array is required",
      });
    }

    console.info({
      messagesCount: messages.length,
      firstMessage: messages[0],
    }, "Processing chat request");

    // Convert UI messages to CoreMessage format
    // Only include text parts, skip tool call parts to avoid re-execution
    const coreMessages: ModelMessage[] = messages.map((msg) => ({
      role: msg.role,
      content: msg.parts
        .filter(part => part.type === 'text' && part.text)
        .map(part => part.text)
        .join(""),
    })).filter(msg => msg.content.trim().length > 0);

    // Add a system message to guide the AI to use only one tool call
    const systemMessage: ModelMessage = { 
      role: 'system',
      content: 'You are an AI assistant. When the user asks for image generation, make only ONE tool call per request. Do not break down requests into multiple tool calls. For example, if asked for "a cola can and a house", choose to generate either the cola or the house, not both.',
    };

    const result = await streamText({
      model: openrouter(env.OPENROUTER_MODEL),
      messages: [systemMessage, ...coreMessages],
      tools: createTools("default", env.RUNWARE_API_KEY),
      toolChoice: 'auto', // Let the model decide when to use tools
    });

    // Use the built-in UI message stream response
    result.pipeUIMessageStreamToResponse(res);
  } catch (error) { 
    console.error({
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    }, "Chat API error");

    // Only send response if headers haven't been sent
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      });
    }

  }
});

export default router;
