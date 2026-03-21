import { Request } from "express";
import { env } from "../config/env";

export async function parseEdi(raw_edi: string, req: Request) {
  const response = await fetch(`${env.parserUrl}/parse`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-request-id": req.headers["x-request-id"] as string,
    },
    body: JSON.stringify({ raw_edi }),
  });

  if (!response.ok) {
    throw new Error(`Parser failed: ${response.status}`);
  }

  return response.json();
}
