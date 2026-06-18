import express from "express";
import { validateCSV } from "../controllers/validation.controller.js";

const router = express.Router();

router.post("/:uploadId", validateCSV);

export default router;