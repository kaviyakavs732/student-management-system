const router = require('express').Router();
const { body, param } = require('express-validator');
const students = require('../controllers/studentController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const fields = [
  body('register_number').trim().isLength({ min: 3, max: 30 }),
  body('name').trim().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('department').trim().isLength({ min: 2, max: 50 }),
  body('year').isInt({ min: 1, max: 5 }),
  body('phone').trim().matches(/^\+?[0-9]{10,15}$/)
];

router.use(authenticate, requireAdmin);
router.get('/', students.list);
router.get('/stats', students.stats);
router.post('/', fields, validate, students.create);
router.put('/:id', param('id').isInt({ min: 1 }), ...fields, validate, students.update);
router.delete('/:id', param('id').isInt({ min: 1 }), validate, students.remove);
module.exports = router;
