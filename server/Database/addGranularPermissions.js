const pool = require('./db');

const up = async () => {
    try {
        await pool.query('BEGIN');

        // 1. Add columns for granular permissions to role_page_access if they don't exist
        await pool.query(`
            ALTER TABLE role_page_access 
            ADD COLUMN IF NOT EXISTS can_read BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS can_write BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS can_edit BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS can_delete BOOLEAN DEFAULT TRUE;
        `);

        // 2. Insert new pages
        const pagesToInsert = [
            { slug: '/bookings', display_name: 'Bookings' },
            { slug: '/booking-list', display_name: 'Booking List' }
        ];

        let newPages = [];
        for (const p of pagesToInsert) {
            const res = await pool.query(
                'INSERT INTO pages (slug, display_name) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET display_name = EXCLUDED.display_name RETURNING id',
                [p.slug, p.display_name]
            );
            newPages.push(res.rows[0].id);
        }

        // 3. Assign only to Admin
        const adminRes = await pool.query("SELECT id FROM roles WHERE name = 'Admin'");
        if (adminRes.rows.length > 0) {
            const adminId = adminRes.rows[0].id;

            for (const pid of newPages) {
                await pool.query(`
                    INSERT INTO role_page_access (role_id, page_id, can_read, can_write, can_edit, can_delete) 
                    VALUES ($1, $2, true, true, true, true)
                    ON CONFLICT (role_id, page_id) DO UPDATE 
                    SET can_read = true, can_write = true, can_edit = true, can_delete = true
                `, [adminId, pid]);
            }
        }

        await pool.query('COMMIT');
        console.log('Successfully updated DB with new pages and granular role permissions!');
    } catch (e) {
        await pool.query('ROLLBACK');
        console.error('Error updating DB:', e);
    } finally {
        pool.end();
    }
};

up();
