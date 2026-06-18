import { processUploadedCSV } from "../services/processing.service.js";

export const processCSV = async (req, res) => {

    try {

        const { uploadId } = req.params;

        const processedFiles = await processUploadedCSV(uploadId);

        return res.status(200).json({

            success: true,

            message: "CSV processed successfully.",

            data: processedFiles

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};