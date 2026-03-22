const pool = require('./db');

const renameColumns = async () => {
    try {
        await pool.query('BEGIN');
        
        // Check if columns exist before renaming
        const check = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'service_booking_details' AND column_name = 'cloudinary_image_id'
        `);

        if (check.rows.length > 0) {
            await pool.query('ALTER TABLE service_booking_details RENAME COLUMN cloudinary_image_id TO image_id');
            await pool.query('ALTER TABLE service_booking_details RENAME COLUMN cloudinary_image_url TO image_url');
            console.log('✅ Columns renamed successfully');
        } else {
            console.log('ℹ️ Columns already renamed or do not exist');
        }

        await pool.query('COMMIT');
    } catch (e) {
        await pool.query('ROLLBACK');
        console.error('❌ Renaming failed:', e.message);
    } finally {
        pool.end();
    }
};

renameColumns();
