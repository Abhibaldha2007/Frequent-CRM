const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided!' });
  }
  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token!' });
  }
};

// 1st Priority: Fakt Super Admin mate (Roles Management & Admin Control)
const superAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied! Super Admin (1st Priority) only.' });
  }
};

// 1st & 2nd Priority: Super Admin ane Admin banne mate
const adminOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'super_admin' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied! Super Admin or Admin required.' });
  }
};

module.exports = { protect, superAdminOnly, adminOnly };