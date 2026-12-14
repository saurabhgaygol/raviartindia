const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { signToken } = require('../utils/jwt');

function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url || null,
        addressLine: user.address_line || null,
        city: user.city || null,
        state: user.state || null,
        pincode: user.pincode || null,
        latitude: user.latitude !== null && user.latitude !== undefined ? Number(user.latitude) : null,
        longitude: user.longitude !== null && user.longitude !== undefined ? Number(user.longitude) : null,
    };
}

async function register(req, res) {
    const { name, email, password } = req.body;

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
        return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "customer")',
        [name, email, hash],
    );

    const user = { id: result.insertId, name, email, role: 'customer' };
    const token = signToken(user);
    res.status(201).json({ token, user: publicUser(user) });
}

async function login(req, res) {
    const { email, password } = req.body;

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user || !user.password_hash) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({ token, user: publicUser(user) });
}

async function me(req, res) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!rows[0]) return res.status(404).json({ message: 'User not found' });
    res.json({ user: publicUser(rows[0]) });
}

async function updateProfile(req, res) {
    const { name } = req.body;
    if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' });
    }

    await db.query('UPDATE users SET name = ? WHERE id = ?', [name.trim(), req.user.id]);
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: publicUser(rows[0]) });
}

async function updateAddress(req, res) {
    const { addressLine, city, state, pincode, latitude, longitude } = req.body;

    await db.query(
        `UPDATE users SET
            address_line = ?,
            city = ?,
            state = ?,
            pincode = ?,
            latitude = ?,
            longitude = ?
         WHERE id = ?`,
        [
            addressLine ? addressLine.trim() : null,
            city ? city.trim() : null,
            state ? state.trim() : null,
            pincode ? pincode.trim() : null,
            latitude !== undefined && latitude !== null && latitude !== '' ? latitude : null,
            longitude !== undefined && longitude !== null && longitude !== '' ? longitude : null,
            req.user.id,
        ],
    );

    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: publicUser(rows[0]) });
}

async function uploadAvatar(req, res) {
    if (!req.file) {
        return res.status(400).json({ message: 'No image file received' });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await db.query('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, req.user.id]);
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: publicUser(rows[0]) });
}

function googleCallback(req, res) {
    const token = signToken(req.user);
    const redirectUrl = `${process.env.CLIENT_URL}/auth/callback?token=${token}`;
    res.redirect(redirectUrl);
}

module.exports = { register, login, me, updateProfile, updateAddress, uploadAvatar, googleCallback };