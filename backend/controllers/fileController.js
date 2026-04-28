const File = require("../models/File");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const toPublicPath = (storedPath = "") => {
  const normalized = String(storedPath).replace(/\\/g, "/");
  if (normalized.includes("/uploads/")) {
    return normalized.slice(normalized.indexOf("/uploads/") + 1);
  }
  if (normalized.startsWith("uploads/")) {
    return normalized;
  }
  return `uploads/${path.basename(normalized)}`;
};

const toPublicUrl = (req, storedPath) => {
  const origin = `${req.protocol}://${req.get("host")}`;
  return `${origin}/${toPublicPath(storedPath)}`;
};

const toDiskPath = (storedPath = "") => {
  const normalized = String(storedPath).replace(/\\/g, "/");
  if (path.isAbsolute(normalized)) {
    return normalized;
  }
  return path.join(__dirname, "..", normalized);
};

// upload file
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file" });

    const fileBuffer = fs.readFileSync(req.file.path);
    const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
    const exists = await File.findOne({ hash, user: req.user.id });

    if (exists) {
      fs.unlinkSync(req.file.path);
      return res.status(409).json({ error: "File already exists" });
    }

    const publicPath = `uploads/${req.file.filename}`;

    const file = await File.create({
      filename: req.file.filename,
      path: publicPath,
      mimetype: req.file.mimetype,
      size: req.file.size,
      hash,
      user: req.user.id
    });

    res.json({
      ...file.toObject(),
      path: toPublicPath(file.path),
      url: toPublicUrl(req, file.path)
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to upload file" });
  }
};


// get all files
exports.getFiles = async (req, res) => {
  try {
    const files = await File.find({ user: req.user.id }).sort({ _id: -1 });
    res.json(
      files.map((file) => ({
        ...file.toObject(),
        path: toPublicPath(file.path),
        url: toPublicUrl(req, file.path)
      }))
    );
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch files" });
  }
};


// delete file
exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user.id });
    if (!file) return res.status(404).json({ error: "Not found" });

    const diskPath = toDiskPath(file.path);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }

    await file.deleteOne();
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ error: "Unable to delete file" });
  }
};