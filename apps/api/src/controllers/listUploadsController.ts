import { Request, Response } from "express";
import { listUploads } from "../services/fileStore.js";

export async function listUploadsController(req: Request, res: Response) {
  const userId = req.user?.id;
  const uploads = await listUploads(userId);
  return res.json(uploads);
}
