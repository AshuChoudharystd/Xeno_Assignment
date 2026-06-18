import fs from "fs";
import path from "path";

import { createObjectCsvWriter } from "csv-writer";

import Upload from "../models/Upload.js";
import ProcessedFile from "../models/ProcessedFile.js";

import { readCSV } from "./csvReader.service.js";

import { CHUNK_SIZE } from "../utils/constants.js";

export const processUploadedCSV = async (uploadId) => {
  // --------------------------------
  // Find Uploaded File
  // --------------------------------

  const upload = await Upload.findById(uploadId);

  if (!upload) {
    throw new Error("Uploaded file not found.");
  }

  // --------------------------------
  // Read CSV
  // --------------------------------

  const rows = await readCSV(upload.filePath);

  // --------------------------------
  // Create processed folder
  // --------------------------------

  const processedDirectory = "processed";

  if (!fs.existsSync(processedDirectory)) {
    fs.mkdirSync(processedDirectory);
  }

  const processedFiles = [];

  // --------------------------------
  // No Split Required
  // --------------------------------

  if (rows.length <= CHUNK_SIZE) {
    const fileName = `processed_${Date.now()}.csv`;

    const filePath = path.join(processedDirectory, fileName);

    const csvWriter = createObjectCsvWriter({
      path: filePath,

      header: Object.keys(rows[0]).map((column) => ({
        id: column,
        title: column,
      })),
    });

    await csvWriter.writeRecords(rows);

    const processedFile = await ProcessedFile.create({
      uploadId,

      fileName,

      filePath,

      rows: rows.length,

      fileSize: fs.statSync(filePath).size,
    });

    upload.processedFiles.push(processedFile._id);

    upload.processingStatus = "COMPLETED";

    await upload.save();

    processedFiles.push(processedFile);

    return processedFiles;
  }

  // --------------------------------
  // Split into Chunks
  // --------------------------------

  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);

    const fileName = `processed_part_${i / CHUNK_SIZE + 1}.csv`;

    const filePath = path.join(processedDirectory, fileName);

    const csvWriter = createObjectCsvWriter({
      path: filePath,

      header: Object.keys(chunk[0]).map((column) => ({
        id: column,
        title: column,
      })),
    });

    await csvWriter.writeRecords(chunk);

    const processedFile = await ProcessedFile.create({
      uploadId,

      fileName,

      filePath,

      rows: chunk.length,

      fileSize: fs.statSync(filePath).size,
    });

    upload.processedFiles.push(processedFile._id);

    processedFiles.push(processedFile);
  }

  upload.processingStatus = "COMPLETED";

  await upload.save();

  return processedFiles;
};
