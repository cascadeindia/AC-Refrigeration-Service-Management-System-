const { r2 } = require('../config/r2');
const { DeleteObjectCommand } = require('@aws-sdk/client-s3');

// Upload a single file (already handled by multer middleware, just return the URL)
const uploadFile = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    // Use R2_PUBLIC_URL if available, otherwise fallback to req.file.location
    const publicUrl = process.env.R2_PUBLIC_URL 
        ? `${process.env.R2_PUBLIC_URL}/${req.file.key}`
        : req.file.location;

    res.status(200).json({
        status: 'success',
        url: publicUrl,                   // R2 Public URL
        key: req.file.key,                // R2 Key for deletion
        original_name: req.file.originalname,
        size: req.file.size,
    });
};

// Upload multiple files
const uploadFiles = (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
    }

    const files = req.files.map(f => ({
        url: process.env.R2_PUBLIC_URL 
            ? `${process.env.R2_PUBLIC_URL}/${f.key}`
            : f.location,
        key: f.key,
        original_name: f.originalname,
        size: f.size,
    }));
    res.status(200).json({ status: 'success', files });
};

// Delete a file from R2 by key
const deleteFile = async (req, res) => {
    const { key } = req.body;
    if (!key) {
        return res.status(400).json({ message: 'key is required' });
    }
    try {
        const command = new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME,
            Key: key,
        });
        await r2.send(command);
        res.json({ status: 'success', message: 'File deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { uploadFile, uploadFiles, deleteFile };
