import ProcessedFile from "../models/ProcessedFile.js";

export const downloadProcessedFile = async (fileId) => {
  const processedFile = await ProcessedFile.findById(fileId);

  if (!processedFile) {
    throw new Error("Processed file not found.");
  }

  return processedFile;
};
