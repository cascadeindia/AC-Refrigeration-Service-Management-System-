const pool = require('./db');

const addExactAddressColumn = async () => {
    try {
        await pool.query(`
            ALTER TABLE service_booking_details 
            ADD COLUMN IF NOT EXISTS exact_address TEXT;
        `);
        console.log('✅ Column exact_address added successfully to service_booking_details!');
    } catch (e) {
        console.error('❌ Migration failed:', e.message);
    } finally {
        pool.end();
    }
};

addExactAddressColumn();
