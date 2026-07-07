const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

exports.signToken = (payload, expiresIn='7d') => jwt.sign(payload, JWT_SECRET, { expiresIn });
exports.verifyToken = (token) => jwt.verify(token, JWT_SECRET);
