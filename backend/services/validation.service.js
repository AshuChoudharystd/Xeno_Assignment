import Upload from "../models/Upload.js";
import ValidationReport from "../models/ValidationReport.js";
import ValidationError from "../models/ValidationError.js";

import { readCSV } from "./csvReader.service.js";
import { validatePhone } from "./phoneValidator.service.js";
import { validateDate } from "./dateValidator.service.js";
import { validateDuplicate } from "./duplicateValidator.service.js";

import { CSV_COLUMNS } from "../utils/constants.js";

export const validateUploadedCSV = async (uploadId) => {
  const upload = await Upload.findById(uploadId);

  if (!upload) {
    throw new Error("Uploaded file not found.");
  }

  const rows = await readCSV(upload.filePath);

  // One Set per upload
  const seenRows = new Set();

  const report = {
    totalRecords: 0,

    validRecords: 0,

    invalidPhoneNumbers: 0,

    invalidDates: 0,

    duplicateRecords: 0,

    missingValues: 0,

    validIndianPhones: 0,

    validSingaporePhones: 0,
  };

  const validationErrors = [];

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];

    report.totalRecords++;

    const rowErrors = [];

    // --------------------------
    // Missing Value Validation
    // --------------------------

    Object.entries(row).forEach(([field, value]) => {
      if (
        value === undefined ||
        value === null ||
        value.toString().trim() === ""
      ) {
        report.missingValues++;

        rowErrors.push({
          field,

          value,

          reason: "Value is missing.",
        });
      }
    });

    // --------------------------
    // Phone Validation
    // --------------------------

    const phoneResult = validatePhone(row[CSV_COLUMNS.PHONE]);

    if (!phoneResult.isValid) {
      report.invalidPhoneNumbers++;

      rowErrors.push({
        field: CSV_COLUMNS.PHONE,

        value: row[CSV_COLUMNS.PHONE],

        reason: phoneResult.reason,
      });
    } else {
      if (phoneResult.country === "India") report.validIndianPhones++;

      if (phoneResult.country === "Singapore") report.validSingaporePhones++;
    }

    // --------------------------
    // Date Validation
    // --------------------------

    const dateResult = validateDate(row[CSV_COLUMNS.DATE]);

    if (!dateResult.isValid) {
      report.invalidDates++;

      rowErrors.push({
        field: CSV_COLUMNS.DATE,

        value: row[CSV_COLUMNS.DATE],

        reason: dateResult.reason,
      });
    }

    // --------------------------
    // Duplicate Validation
    // --------------------------

    const duplicateResult = validateDuplicate(row, seenRows);

    if (duplicateResult.isDuplicate) {
      report.duplicateRecords++;

      rowErrors.push({
        field: "row",

        value: "",

        reason: duplicateResult.reason,
      });
    }

    // --------------------------
    // Valid Record
    // --------------------------

    if (rowErrors.length === 0) {
      report.validRecords++;
    } else {
      validationErrors.push({
        uploadId,

        rowNumber: index + 1,

        errors: rowErrors,
      });
    }
  }

  // --------------------------
  // Save Validation Report
  // --------------------------

  const savedReport = await ValidationReport.create({
    uploadId,

    ...report,
  });

  // --------------------------
  // Save Validation Errors
  // --------------------------

  if (validationErrors.length > 0) {
    await ValidationError.insertMany(validationErrors);
  }

  // --------------------------
  // Update Upload Status
  // --------------------------

  upload.validationReport = savedReport._id;
  upload.processingStatus = "VALIDATED";

  await upload.save();

  return {
    report: savedReport,

    totalErrorRows: validationErrors.length,
  };
};
