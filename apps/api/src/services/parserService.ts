import { env } from "../config/env";

export async function parseEdi(raw_edi: string, requestId?: string) {
  const response = await fetch(`${env.parserUrl}/parse`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(requestId ? { "x-request-id": requestId } : {}),
    },
    body: JSON.stringify({ raw_edi }),
  });

  if (!response.ok) {
    throw new Error(`Parser failed: ${response.status}`);
  }

  return response.json();
}
