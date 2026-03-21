import { Request } from "express";
import { env } from "../config/env";

export async function validateEdi(transaction_type: string, segments: unknown[], req: Request) {
  const response = await fetch(`${env.validatorUrl}/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-request-id": req.headers["x-request-id"] as string,
    },
    body: JSON.stringify({ transaction_type, segments }),
  });

  if (!response.ok) {
    throw new Error(`Validator failed: ${response.status}`);
  }

  return response.json();
}
