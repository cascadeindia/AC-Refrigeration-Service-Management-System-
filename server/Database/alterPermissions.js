const pool = require('./db');

const alterTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_page_access (
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          page_id INTEGER REFERENCES pages(id) ON DELETE CASCADE,
          PRIMARY KEY (user_id, page_id)
      );
    `);
    console.log('Successfully added user_page_access table');
  } catch (error) {
    console.error('Error altering table:', error);
  } finally {
    pool.end();
  }
};

alterTable();
