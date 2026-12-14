const db = require('../config/db');

async function getCart(req, res) {
    const [rows] = await db.query(
        `SELECT ci.id, ci.qty, p.id AS product_id, p.slug, p.name, p.price, p.image, p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?`,
        [req.user.id],
    );
    res.json({ items: rows });
}

async function addItem(req, res) {
    const { productId, qty } = req.body;
    const quantity = Math.max(1, parseInt(qty, 10) || 1);

    const [[product]] = await db.query('SELECT id, stock FROM products WHERE id = ? AND is_active = 1', [productId]);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    await db.query(
        `INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE qty = qty + VALUES(qty)`,
        [req.user.id, productId, quantity],
    );

    res.status(201).json({ message: 'Added to cart' });
}

async function updateItem(req, res) {
    const quantity = parseInt(req.body.qty, 10);

    const [result] = await db.query('UPDATE cart_items SET qty = ? WHERE id = ? AND user_id = ?', [
        quantity,
        req.params.itemId,
        req.user.id,
    ]);

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cart item not found' });
    res.json({ message: 'Updated' });
}

async function removeItem(req, res) {
    const [result] = await db.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [
        req.params.itemId,
        req.user.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cart item not found' });
    res.json({ message: 'Removed' });
}

async function clearCart(req, res) {
    await db.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Cart cleared' });
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };