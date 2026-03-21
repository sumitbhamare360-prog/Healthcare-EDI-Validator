import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import { uploadController } from "../controllers/uploadController.js";
import { uploadMetaController } from "../controllers/uploadMetaController.js";
import { listUploadsController } from "../controllers/listUploadsController.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.edi', '.txt', '.dat', '.x12', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext)
      ? cb(null, true)
      : cb(new Error(`Unsupported file type: ${ext}`));
  },
});

router.post("/", upload.single("file"), uploadController);
router.get("/", asyncHandler(listUploadsController));
router.get("/:fileId", asyncHandler(uploadMetaController));

router.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err.code === 'LIMIT_FILE_SIZE')
    return res.status(413).json({ error: 'File exceeds 50 MB limit.' });
  res.status(400).json({ error: err.message });
});

export default router;
