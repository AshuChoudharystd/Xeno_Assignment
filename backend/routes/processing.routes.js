import express from "express";
import { processCSV } from "../controllers/processing.controller.js";

const router = express.Router();

router.post("/:uploadId", processCSV);

export default router;