import mongoose from "mongoose";

const ProcessedFileSchema = new mongoose.Schema(
    {
        uploadId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Upload",
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        rows: {
            type: Number,
            default: 0
        },

        fileSize: {
            type: Number,
            default: 0
        },

        downloadCount: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("ProcessedFile", ProcessedFileSchema);