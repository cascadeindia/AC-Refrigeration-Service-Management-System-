const { S3Client, ListBucketsCommand, ListObjectsV2Command, PutObjectCommand } = require("@aws-sdk/client-s3");
require("dotenv").config();

const r2 = new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
});

async function testR2() {
    try {
        console.log("1. Testing ListBuckets (Global)...");
        const listBucketsCmd = new ListBucketsCommand({});
        const buckets = await r2.send(listBucketsCmd);
        console.log("✅ Success! Available Buckets:", buckets.Buckets.map(b => b.Name));
    } catch (err) {
        console.log("❌ ListBuckets Failed: " + err.name);
        try {
            console.log("2. Testing ListObjects (Specific Bucket)...");
            const listCmd = new ListObjectsV2Command({
                Bucket: process.env.R2_BUCKET_NAME,
                MaxKeys: 1
            });
            await r2.send(listCmd);
            console.log("✅ Success! ListObjects worked for: " + process.env.R2_BUCKET_NAME);
        } catch (err2) {
            console.log("❌ ListObjects Failed: " + err2.name + " (" + err2.message + ")");
        }
    }
}
testR2();
