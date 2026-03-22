const pool = require('./db');

const alterTable = async () => {
  try {
    // Add custom_id column to users table
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN custom_id VARCHAR(100) UNIQUE;
    `);
    console.log('Successfully added custom_id to users table');
    
    // Optionally create an admin user manually if they want to login as 'admin', 'Pass@123'
    // First check if role 'Admin' exists and get its ID
    const roleResult = await pool.query("SELECT id FROM roles WHERE name = 'Admin'");
    if (roleResult.rows.length > 0) {
      const adminRoleId = roleResult.rows[0].id;
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('Pass@123', salt);
      
      // Upsert admin user
      await pool.query(`
        INSERT INTO users (username, email, password_hash, role_id, custom_id) 
        VALUES ('Admin', 'admin@example.com', $1, $2, 'admin')
        ON CONFLICT (email) DO NOTHING;
      `, [hash, adminRoleId]);
      console.log('Admin user seeded with ID: admin, Pass: Pass@123');
    }
    
  } catch (error) {
    if (error.code === '42701') { // column already exists error code
        console.log('Column custom_id already exists.');
    } else {
        console.error('Error altering table:', error);
    }
  } finally {
    pool.end();
  }
};

alterTable();
