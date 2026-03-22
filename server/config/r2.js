const { S3Client } = require("@aws-sdk/client-s3");
const multer = require("multer");
const multerS3 = require("multer-s3");
require("dotenv").config();

const r2 = new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
});

const uploadImage = multer({
    storage: multerS3({
        s3: r2,
        bucket: process.env.R2_BUCKET_NAME,
        metadata: function (req, file, cb) {
            cb(null, { fieldName: file.fieldname });
        },
        key: function (req, file, cb) {
            const fileName = `images/${Date.now()}-${file.originalname}`;
            cb(null, fileName);
        }
    })
});

const uploadDocument = multer({
    storage: multerS3({
        s3: r2,
        bucket: process.env.R2_BUCKET_NAME,
        key: function (req, file, cb) {
            const fileName = `documents/${Date.now()}-${file.originalname}`;
            cb(null, fileName);
        }
    })
});

module.exports = { r2, uploadImage, uploadDocument };
