import express from "express";
import cors from "cors";
import downloadRoutes from "./routes/download.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import validationRoutes from "./routes/validation.routes.js";
import processingRoutes from "./routes/processing.routes.js";

const app = express();

app.use(cors({
    origin:"*"
}));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/api/upload", uploadRoutes);
app.use("/api/validate", validationRoutes);
app.use("/api/process", processingRoutes);
app.use("/api/download", downloadRoutes);
export default app;
