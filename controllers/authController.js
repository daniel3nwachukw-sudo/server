const bcrypt = require('bcryptjs');
const { signToken } = require('../services/jwtService');
const users = require('../data/users');

exports.register = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const existing = users.find((u) => u.email === email);
  if (existing) return res.status(409).json({ error: 'user exists' });
  const hash = await bcrypt.hash(password, 10);
  const id = Date.now().toString();
  const user = { id, email, passwordHash: hash };
  users.push(user);
  res.json({ id, email, token: signToken({ sub: id, email }) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(401).json({ error: 'invalid' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid' });
  res.json({ id: user.id, email: user.email, token: signToken({ sub: user.id, email: user.email }) });
};

exports.logout = (req, res) => res.json({ ok: true });
