// import multer
const multer = require("multer");

// import fs (file system)
const fs = require("fs");

// import path
const path = require("path");
const uploadsDir = path.join(__dirname, "..", "uploads");

// create uploads folder if not exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

// allowed MIME types
const allowedTypes = [
  // images
  "image/jpeg", "image/png", "image/gif",

  // video
  "video/mp4", "video/mpeg",

  // audio
  "audio/mpeg", "audio/wav",

  // docs
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

// filter
const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("File type not allowed"), false);
  }
};

// export multer
module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1000 * 1024 * 1024 }
});