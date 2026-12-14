const router = require('express').Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 100 }),
  body('register_number').trim().isLength({ min: 3, max: 30 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8, max: 72 }),
  body('department').trim().isLength({ min: 2, max: 50 }),
  body('year').isInt({ min: 1, max: 5 }),
  body('phone').trim().matches(/^\+?[0-9]{10,15}$/)
], validate, auth.register);

router.post('/login', loginLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').isString().notEmpty().isLength({ max: 72 })
], validate, auth.login);

router.post('/logout', authenticate, auth.logout);
router.get('/me', authenticate, auth.me);
module.exports = router;
