import mongoose from "mongoose";

const UploadSchema = new mongoose.Schema(
  {
    originalFileName: {
      type: String,
      required: true,
    },

    storedFileName: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    totalRows: {
      type: Number,
      default: 0,
    },

    uploadedBy: {
      type: String,
      default: "Guest",
    },

    processingStatus: {
      type: String,
      enum: [
        "UPLOADED",
        "VALIDATING",
        "VALIDATED",
        "PROCESSING",
        "COMPLETED",
        "FAILED",
      ],
      default: "UPLOADED",
    },

    processingTime: {
      type: Number,
      default: 0,
    },

    validationReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ValidationReport",
      default: null,
    },

    processedFiles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ProcessedFile",
      },
    ],
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Upload", UploadSchema);
