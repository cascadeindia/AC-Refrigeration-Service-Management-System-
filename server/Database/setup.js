const fs = require('fs');
const path = require('path');
const pool = require('./db');

const setupDatabase = async () => {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Running schema setup...');
    await pool.query(schemaSql);
    console.log('Database tables created and seeded successfully!');
  } catch (error) {
    console.error('Error setting up database:', error);
  } finally {
    pool.end();
  }
};

setupDatabase();
