
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

// Get the absolute path of the upload directory
const uploadDirectory = fileURLToPath(
  new URL("../uploads/reports/", import.meta.url)
);

// Create the directory automatically if it doesn't exist
fs.mkdirSync(uploadDirectory, { recursive: true });

// Allowed image types
const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Configure where and how images are stored
const storage = multer.diskStorage({

  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = allowedMimeTypes[file.mimetype];

    const uniqueName = `${Date.now()}-${randomUUID()}${extension}`;

    callback(null, uniqueName);
  },

});

// Check image type
function fileFilter(req, file, callback) {

  if (allowedMimeTypes[file.mimetype]) {
    callback(null, true);
  } else {
    callback(
      new Error("Only JPG, PNG, and WEBP images are allowed.")
    );
  }

}

// Create Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;
