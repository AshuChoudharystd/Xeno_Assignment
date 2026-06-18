import mongoose from "mongoose";

const ValidationErrorSchema = new mongoose.Schema(
  {
    uploadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Upload",
      required: true,
    },

    rowNumber: {
      type: Number,
      required: true,
    },

    errors: [
      {
        field: {
          type: String,
          required: true,
        },

        value: {
          type: String,
          default: "",
        },

        reason: {
          type: String,
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("ValidationError", ValidationErrorSchema);
