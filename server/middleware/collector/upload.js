import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../../configs/cloudinary.js";

//This configs is for direct upload of image in cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "proofs",
    public_id: `request_${req.params.id}_${Date.now()}`,
    allowed_formats: ["jpg", "png", "jpeg"],
  }),
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

export const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024}, // max filesize is 5mb
    fileFilter,
});