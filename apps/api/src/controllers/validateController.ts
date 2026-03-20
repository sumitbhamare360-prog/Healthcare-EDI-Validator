import { Request, Response } from "express";
import { saveValidationResult } from "../services/fileStore";
import { validateEdi } from "../services/validatorService";

export async function validateController(req: Request, res: Response) {
  try {
    const { transaction_type, segments, fileId } = req.body || {};
    const requestId = Array.isArray(req.headers["x-request-id"])
      ? req.headers["x-request-id"][0]
      : req.headers["x-request-id"];
    if (!transaction_type || !Array.isArray(segments)) {
      return res.status(400).json({ error: "transaction_type and segments are required" });
    }

    const result = await validateEdi(transaction_type, segments, typeof requestId === "string" ? requestId : undefined);
    if (typeof fileId === "string" && fileId.trim()) {
      await saveValidationResult(fileId, result, req.user?.id);
    }

    return res.json(result);
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "Validation failed" });
  }
}
