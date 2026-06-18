import { createUpload } from "../services/upload.service.js";

export const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,

        message: "Please upload a CSV file.",
      });
    }

    const upload = await createUpload(req.file);

    return res.status(201).json({
      success: true,

      message: "Dataset uploaded successfully.",

      data: {
        uploadId: upload._id,

        originalFileName: upload.originalFileName,

        fileSize: upload.fileSize,

        processingStatus: upload.processingStatus,
      },
    });
  } catch (error) {
    console.error("Upload Error:", error);

    return res.status(500).json({
      success: false,

      message: "Failed to upload dataset.",

      error: error.message,
    });
  }
};
