// here, we're creating a reusable function that takes the file received by Multer and uploads it to Cloudinary.
import cloudinary from "../config/cloudinary";
import { UploadApiResponse } from "cloudinary";

const uploadToCloudinary = (
  fileBuffer: Buffer,
  originalName: string,
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "delivery-management-system/delivery-proofs",
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
        filename_override: originalName,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);

          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary upload failed."));
        }

        resolve(result);
      },
    );

    uploadStream.end(fileBuffer);
  });
};

export default uploadToCloudinary;
