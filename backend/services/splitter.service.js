import Upload from "../models/Upload.js";

export const createUpload = async (file) => {

    const upload = await Upload.create({

        originalFileName: file.originalname,

        storedFileName: file.filename,

        filePath: file.path,

        fileSize: file.size,

        processingStatus: "UPLOADED"

    });

    return upload;

};