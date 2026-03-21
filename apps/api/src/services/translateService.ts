import { Request } from "express";
import { env } from "../config/env";

export async function translateEdi(
  payload: { transaction_type?: string; parsed: unknown; issues?: unknown[] },
  req: Request,
) {
  const response = await fetch(`${env.aiUrl}/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-request-id": req.headers["x-request-id"] as string,
    },
    body: JSON.stringify({
      transaction_type: payload.transaction_type ?? undefined,
      parsed: payload.parsed,
      issues: payload.issues ?? undefined,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(body || `AI translate failed: ${response.status}`);
  }

  return response.json();
}
