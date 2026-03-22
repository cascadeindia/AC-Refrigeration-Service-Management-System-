// routes/uploadRoutes.js
const express = require('express');
const router = express.Router();
const { uploadImage, uploadDocument } = require('../config/r2');
const { uploadFile, uploadFiles, deleteFile } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/upload/image  — single image upload (Public to allow guest bookings)
router.post('/image', uploadImage.single('file'), uploadFile);

// POST /api/upload/images — multiple images (max 10) (Admin/User only)
router.post('/images', protect, uploadImage.array('files', 10), uploadFiles);

// POST /api/upload/document — single PDF/doc
router.post('/document', uploadDocument.single('file'), uploadFile);

// DELETE /api/upload — delete a file from R2 by key
router.delete('/', protect, deleteFile);

module.exports = router;
