const pool = require('../Database/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  const { username, email, password, custom_id, role } = req.body;

  try {
    // Check if user exists by email or custom_id
    const userExists = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR custom_id = $2', 
      [email, custom_id]
    );
    
    if (userExists.rows.length > 0) {
      if (userExists.rows.some(u => u.email === email)) {
          return res.status(400).json({ message: 'User with this email already exists' });
      }
      if (userExists.rows.some(u => u.custom_id === custom_id)) {
          return res.status(400).json({ message: 'User with this Custom ID already exists' });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Get role ID (default to 'User' if not specified or invalid)
    let roleName = role || 'User';
    const roleResult = await pool.query('SELECT id FROM roles WHERE name = $1', [roleName]);
    const roleId = roleResult.rows.length > 0 ? roleResult.rows[0].id : 2;

    // Insert user
    const newUser = await pool.query(
      'INSERT INTO users (username, email, password_hash, role_id, custom_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, custom_id',
      [username, email, passwordHash, roleId, custom_id]
    );

    res.status(201).json({
      status: 'success',
      data: newUser.rows[0]
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const login = async (req, res) => {
  // input can be email or custom_id
  const { identifier, password } = req.body;

  try {
    // Find user and their role by email OR custom_id
    const result = await pool.query(
      `SELECT u.*, r.name as role_name 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.email = $1 OR u.custom_id = $1 OR u.username = $1`,
      [identifier]
    );

    const user = result.rows[0];

    if (user && (await bcrypt.compare(password, user.password_hash))) {
      // Create JWT
      const token = jwt.sign(
        { id: user.id, role: user.role_name },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      // Get page access permissions
      const permissions = await pool.query(
        `SELECT p.slug 
         FROM pages p 
         JOIN role_page_access rpa ON p.id = rpa.page_id 
         WHERE rpa.role_id = $1`,
        [user.role_id]
      );

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        custom_id: user.custom_id,
        role: user.role_name,
        token: token,
        permissions: permissions.rows.map(p => p.slug)
      });
    } else {
      res.status(401).json({ message: 'Invalid ID/Email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login };

