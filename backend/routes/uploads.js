const router = require('express').Router();
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const { protect } = require('../middleware/auth');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB without cloudinary
});

router.post('/', protect, upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  // If Cloudinary configured, use it
  if (process.env.CLOUDINARY_CLOUD_NAME) {
    const cloudinary = require('../config/cloudinary');
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;
    const isImage = req.file.mimetype.startsWith('image/');
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'chatsphere/files',
      resource_type: isImage ? 'image' : 'raw',
    });
    return res.json({
      public_id: result.public_id,
      url: result.secure_url,
      name: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
    });
  }

  // Fallback: return base64 data URL (works without Cloudinary, small files only)
  const b64 = Buffer.from(req.file.buffer).toString('base64');
  const dataUrl = `data:${req.file.mimetype};base64,${b64}`;
  res.json({
    public_id: `local_${Date.now()}`,
    url: dataUrl,
    name: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
}));

module.exports = router;
