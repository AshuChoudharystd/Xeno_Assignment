import mongoose from "mongoose";

const ValidationReportSchema = new mongoose.Schema(
    {
        uploadId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Upload",
            required: true
        },

        totalRecords: {
            type: Number,
            default: 0
        },

        validRecords: {
            type: Number,
            default: 0
        },

        invalidPhoneNumbers: {
            type: Number,
            default: 0
        },

        invalidDates: {
            type: Number,
            default: 0
        },

        duplicateRecords: {
            type: Number,
            default: 0
        },

        missingValues: {
            type: Number,
            default: 0
        },

        validIndianPhones: {
            type: Number,
            default: 0
        },

        validSingaporePhones: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("ValidationReport", ValidationReportSchema);