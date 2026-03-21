import { Request, Response } from "express";
import { saveValidationResult } from "../services/fileStore.js";
import { validateEdi } from "../services/validatorService.js";

export async function validateController(req: Request, res: Response) {
  try {
    const { transaction_type, segments } = req.body || {};
    if (!transaction_type || !Array.isArray(segments)) {
      return res.status(400).json({ error: "transaction_type and segments are required" });
    }

    const result = await validateEdi(transaction_type, segments, req);
    if (req.body.fileId) {
      await saveValidationResult(req.body.fileId, result, (req as any).user?.id);
    }

    return res.json(result);
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "Validation failed" });
  }
}
