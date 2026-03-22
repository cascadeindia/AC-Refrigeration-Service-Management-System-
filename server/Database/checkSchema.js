const pool = require('./db');

const queryDb = async () => {
    try {
        const pages = await pool.query('SELECT * FROM pages;');
        console.log("PAGES:", pages.rows);
        
        const rpa = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'role_page_access'");
        console.log("RPA COLUMNS:", rpa.rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
};

queryDb();
