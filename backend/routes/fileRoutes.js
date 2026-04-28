const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const auth = require("../middleware/authMiddleware");

const {
  uploadFile,
  getFiles,
  deleteFile
} = require("../controllers/fileController");

// upload
router.post("/upload", auth, upload.single("file"), uploadFile);

// get files
router.get("/", auth, getFiles);

// delete
router.delete("/:id", auth, deleteFile);

module.exports = router;