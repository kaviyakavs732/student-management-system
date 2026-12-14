const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 1000
});
const signToken = user => jwt.sign(
  { id: user.id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

exports.register = async (req, res, next) => {
  const { name, register_number, email, password, department, year, phone } = req.body;
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();
    const hash = await bcrypt.hash(password, 12);
    const [userResult] = await conn.execute(
      'INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',
      [name.trim(), email.toLowerCase(), hash, 'student']
    );
    await conn.execute(
      `INSERT INTO students (user_id,register_number,name,email,department,year,phone)
       VALUES (?,?,?,?,?,?,?)`,
      [userResult.insertId, register_number.trim(), name.trim(), email.toLowerCase(),
       department.trim(), Number(year), phone.trim()]
    );
    await conn.commit();
    const user = { id: userResult.insertId, name: name.trim(), email: email.toLowerCase(), role: 'student' };
    res.cookie('token', signToken(user), cookieOptions());
    return res.status(201).json({ success: true, message: 'Registration successful', user });
  } catch (err) {
    if (conn) await conn.rollback();
    return next(err);
  } finally {
    if (conn) conn.release();
  }
};

exports.login = async (req, res, next) => {
  try {
    const email = req.body.email.toLowerCase();
    const [rows] = await pool.execute(
      'SELECT id,name,email,password_hash,role FROM users WHERE email = ? LIMIT 1', [email]
    );
    if (!rows.length || !(await bcrypt.compare(req.body.password, rows[0].password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const user = rows[0];
    res.cookie('token', signToken(user), cookieOptions());
    return res.json({
      success: true, message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) { return next(err); }
};

exports.logout = (req, res) => {
  res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
  return res.json({ success: true, message: 'Logged out successfully' });
};

exports.me = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT u.id,u.name,u.email,u.role,s.id AS student_id,s.register_number,
              s.department,s.year,s.phone
       FROM users u LEFT JOIN students s ON s.user_id=u.id WHERE u.id=?`, [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    return res.json({ success: true, user: rows[0] });
  } catch (err) { return next(err); }
};
