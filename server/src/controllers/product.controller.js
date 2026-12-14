const db = require('../config/db');

async function list(req, res) {
    const [rows] = await db.query('SELECT * FROM products WHERE is_active = 1 ORDER BY id');
    res.json({ products: rows });
}

async function getOne(req, res) {
    const [rows] = await db.query('SELECT * FROM products WHERE slug = ? AND is_active = 1', [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found' });
    res.json({ product: rows[0] });
}

module.exports = { list, getOne };