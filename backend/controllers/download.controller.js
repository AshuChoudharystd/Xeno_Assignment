import { downloadProcessedFile } from "../services/download.service.js";

export const downloadCSV = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await downloadProcessedFile(fileId);

    return res.download(file.filePath, file.fileName);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};
