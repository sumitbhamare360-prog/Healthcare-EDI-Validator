import { Request, Response } from "express";
import { askAssistant } from "../services/aiService";

export async function chatController(req: Request, res: Response) {
  try {
    const { transaction_type, segment, error, value, question } = req.body || {};
    const requestId = Array.isArray(req.headers["x-request-id"])
      ? req.headers["x-request-id"][0]
      : req.headers["x-request-id"];
    const resolvedSegment = segment || "GENERAL";
    const resolvedError = error || question || "General question";
    if (!resolvedSegment || !resolvedError) {
      return res.status(400).json({ error: "segment and error are required" });
    }

    const answer = await askAssistant(
      {
        transaction_type: String(transaction_type || "unknown"),
        segment: String(resolvedSegment),
        error: String(resolvedError),
        value: value == null ? undefined : String(value),
        question: question == null ? undefined : String(question),
      },
      typeof requestId === "string" ? requestId : undefined,
    );

    return res.json(answer);
  } catch (serviceError) {
    return res.status(502).json({ error: serviceError instanceof Error ? serviceError.message : "AI failed" });
  }
}
