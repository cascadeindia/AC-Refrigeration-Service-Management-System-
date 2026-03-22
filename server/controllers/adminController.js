const pool = require('../Database/db');
const bcrypt = require('bcryptjs');

const getRoles = async (req, res) => {
    try {
        const roles = await pool.query('SELECT id, name FROM roles');
        const roleAccess = await pool.query('SELECT role_id, page_id, can_read, can_write, can_edit, can_delete FROM role_page_access');
        
        const rolesWithAccess = roles.rows.map(r => ({
            ...r,
            page_permissions: roleAccess.rows.filter(ra => ra.role_id === r.id).reduce((acc, curr) => {
                acc[curr.page_id] = {
                    can_read: curr.can_read,
                    can_write: curr.can_write,
                    can_edit: curr.can_edit,
                    can_delete: curr.can_delete
                };
                return acc;
            }, {})
        }));
        res.json(rolesWithAccess);
    } catch (e) { 
        res.status(500).json({message: e.message}); 
    }
};

const getPages = async (req, res) => {
    try {
        const pages = await pool.query('SELECT id, slug, display_name FROM pages');
        res.json(pages.rows);
    } catch (e) { 
        res.status(500).json({message: e.message}); 
    }
};

const updateRolePages = async (req, res) => {
    const { role_id, page_permissions } = req.body;
    try {
        await pool.query('BEGIN');
        await pool.query('DELETE FROM role_page_access WHERE role_id = $1', [role_id]);
        
        for (const [pid, perms] of Object.entries(page_permissions)) {
            // Only add if at least 'can_read' is true, or similar logic. 
            // We'll store it as long as the page is enabled (checked) in the front-end.
            if (perms) {
                await pool.query(`
                    INSERT INTO role_page_access 
                    (role_id, page_id, can_read, can_write, can_edit, can_delete) 
                    VALUES ($1, $2, $3, $4, $5, $6)
                `, [
                    role_id, 
                    pid, 
                    perms.can_read || false, 
                    perms.can_write || false, 
                    perms.can_edit || false, 
                    perms.can_delete || false
                ]);
            }
        }
        
        await pool.query('COMMIT');
        res.json({ success: true, message: 'Permissions updated successfully' });
    } catch (e) { 
        await pool.query('ROLLBACK');
        res.status(500).json({message: e.message}); 
    }
};

const changePassword = async (req, res) => {
    const { newPassword } = req.body;
    const userId = req.user.id;

    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
};

const getCustomers = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id, u.username, u.email, u.custom_id, u.created_at, u.is_active, r.name as role_name 
            FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.role_id = 2
            ORDER BY u.created_at DESC
        `);
        res.json(result.rows);
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
};

const toggleCustomerStatus = async (req, res) => {
    const { id } = req.params;
    const { is_active } = req.body;
    try {
        await pool.query('UPDATE users SET is_active = $1 WHERE id = $2 AND role_id = 2', [is_active, id]);
        res.json({ success: true, message: `Customer ${is_active ? 'activated' : 'deactivated'} successfully` });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
};

const updateCustomer = async (req, res) => {
    const { id } = req.params;
    const { username, email, custom_id } = req.body;
    try {
        await pool.query(
            'UPDATE users SET username = $1, email = $2, custom_id = $3 WHERE id = $4 AND role_id = 2',
            [username, email, custom_id, id]
        );
        res.json({ success: true, message: 'Customer updated successfully' });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
};

module.exports = { 
    getRoles, 
    getPages, 
    updateRolePages, 
    changePassword, 
    getCustomers, 
    toggleCustomerStatus, 
    updateCustomer 
};
