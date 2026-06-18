import { validateUploadedCSV } from "../services/validation.service.js";

export const validateCSV = async (req, res) => {

    try {

        const { uploadId } = req.params;

        const report = await validateUploadedCSV(uploadId);

        return res.status(200).json({

            success: true,

            message: "Validation completed successfully.",

            data: report

        });

    }

    catch (error) {

        console.error("Validation Error:", error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};