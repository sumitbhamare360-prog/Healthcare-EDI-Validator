import { Request, Response } from "express";

import { getAiProvider } from "../services/aiService";

export async function providerController(req: Request, res: Response) {
  try {
    const provider = await getAiProvider(req);
    return res.json(provider);
  } catch {
    return res.status(502).json({ provider: "gemini", model: "unknown" });
  }
}
