const pool = require('../config/database');

exports.list = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const clauses = [];
    const params = [];
    const search = String(req.query.search || '').trim();
    if (search) {
      clauses.push('(department LIKE ? OR name LIKE ? OR register_number LIKE ? OR email LIKE ?)');
      params.push(`${search}%`, `%${search}%`, `${search}%`, `${search}%`);
    }
    if (req.query.department) { clauses.push('department = ?'); params.push(String(req.query.department)); }
    if (req.query.year) {
      const year = Number(req.query.year);
      if (!Number.isInteger(year) || year < 1 || year > 5) {
        return res.status(400).json({ success: false, message: 'Year must be between 1 and 5' });
      }
      clauses.push('year = ?'); params.push(year);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [[count]] = await pool.execute(`SELECT COUNT(*) AS total FROM students ${where}`, params);
    const [students] = await pool.execute(
      `SELECT id,register_number,name,email,department,year,phone,created_at,updated_at
       FROM students ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    return res.json({ success: true, page, limit, total: count.total,
      totalPages: Math.ceil(count.total / limit), students });
  } catch (err) { return next(err); }
};

exports.stats = async (req, res, next) => {
  try {
    const [[s]] = await pool.execute(`
      SELECT COUNT(*) AS total,
       COALESCE(SUM(department='IT'),0) AS it,
       COALESCE(SUM(department='CSE'),0) AS cse,
       COALESCE(SUM(department='ECE'),0) AS ece
      FROM students`);
    s.other = Number(s.total) - Number(s.it) - Number(s.cse) - Number(s.ece);
    return res.json({ success: true, stats: s });
  } catch (err) { return next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { register_number, name, email, department, year, phone } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO students (register_number,name,email,department,year,phone) VALUES (?,?,?,?,?,?)`,
      [register_number.trim(), name.trim(), email.toLowerCase(), department.trim(), Number(year), phone.trim()]
    );
    return res.status(201).json({ success: true, message: 'Student added', id: result.insertId });
  } catch (err) { return next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { register_number, name, email, department, year, phone } = req.body;
    const [result] = await pool.execute(
      `UPDATE students SET register_number=?,name=?,email=?,department=?,year=?,phone=? WHERE id=?`,
      [register_number.trim(), name.trim(), email.toLowerCase(), department.trim(), Number(year), phone.trim(), Number(req.params.id)]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found' });
    return res.json({ success: true, message: 'Student updated' });
  } catch (err) { return next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM students WHERE id=?', [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found' });
    return res.json({ success: true, message: 'Student deleted' });
  } catch (err) { return next(err); }
};
