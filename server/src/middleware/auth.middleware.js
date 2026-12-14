const { verifyToken } = require('../utils/jwt');

function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ message: 'Login required' });
    }

    try {
        req.user = verifyToken(token);
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired session, please login again' });
    }
}

module.exports = { requireAuth };