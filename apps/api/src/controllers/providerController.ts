import { Request, Response } from "express";

import { getAiProvider } from "../services/aiService";

export async function providerController(req: Request, res: Response) {
  try {
    const requestId = Array.isArray(req.headers["x-request-id"])
      ? req.headers["x-request-id"][0]
      : req.headers["x-request-id"];
    const provider = await getAiProvider(typeof requestId === "string" ? requestId : undefined);
    return res.json(provider);
  } catch {
    return res.status(502).json({ provider: "gemini", model: "unknown" });
  }
}
