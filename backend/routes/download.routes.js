import express from "express";
import { downloadCSV } from "../controllers/download.controller.js";

const router = express.Router();

router.get("/:fileId", downloadCSV);

export default router;