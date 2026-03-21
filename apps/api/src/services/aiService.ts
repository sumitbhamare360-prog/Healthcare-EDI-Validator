import { Request } from "express";
import { env } from "../config/env";

export async function askAssistant(
  payload: { transaction_type: string; segment: string; error: string; value?: string; question?: string },
  req: Request,
) {
  const response = await fetch(`${env.aiUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-request-id": req.headers["x-request-id"] as string,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`AI service failed: ${response.status}`);
  }

  return response.json();
}

export async function getAiProvider(req: Request): Promise<{ provider: "ollama" | "gemini"; model: string }> {
  const response = await fetch(`${env.aiUrl}/provider`, {
    headers: { 
      "Content-Type": "application/json", 
      "x-request-id": req.headers["x-request-id"] as string 
    },
  });
  if (!response.ok) {
    throw new Error("AI provider unavailable");
  }
  return response.json() as Promise<{ provider: "ollama" | "gemini"; model: string }>;
}
