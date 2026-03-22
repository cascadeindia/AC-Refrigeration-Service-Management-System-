const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_yEwI7qZHWd1i@ep-falling-darkness-ah03ja5z-pooler.c-3.us-east-1.aws.neon.tech/sanu?sslmode=require&channel_binding=require",
    ssl: { rejectUnauthorized: false }
});

async function run() {
    try {
        console.log("Checking for 'is_active' column...");
        const res = await pool.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='is_active') THEN
                    ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
                    RAISE NOTICE 'Added is_active column';
                ELSE
                    RAISE NOTICE 'is_active column already exists';
                END IF;
            END $$;
        `);
        console.log("Migration finished.");
    } catch (e) {
        console.error("Migration failed:", e);
    } finally {
        await pool.end();
    }
}

run();
