import { env } from "../config/env";

export async function askAssistant(
  payload: { transaction_type: string; segment: string; error: string; value?: string; question?: string },
  requestId?: string,
) {
  const response = await fetch(`${env.aiUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(requestId ? { "x-request-id": requestId } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`AI service failed: ${response.status}`);
  }

  return response.json();
}

export async function getAiProvider(requestId?: string): Promise<{ provider: "ollama" | "gemini"; model: string }> {
  const response = await fetch(`${env.aiUrl}/provider`, {
    headers: requestId ? { "x-request-id": requestId } : undefined,
  });
  if (!response.ok) {
    throw new Error("AI provider unavailable");
  }
  return response.json() as Promise<{ provider: "ollama" | "gemini"; model: string }>;
}
