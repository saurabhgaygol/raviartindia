const db = require('../config/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function attachImages(products) {
    if (products.length === 0) return products;
    const ids = products.map((p) => p.id);
    const [images] = await db.query(
        'SELECT * FROM product_images WHERE product_id IN (?) ORDER BY sort_order ASC, id ASC',
        [ids],
    );
    const byProduct = {};
    images.forEach((img) => {
        if (!byProduct[img.product_id]) byProduct[img.product_id] = [];
        byProduct[img.product_id].push(img);
    });
    return products.map((p) => ({ ...p, images: byProduct[p.id] || [] }));
}

// ---------- Products ----------

async function listProducts(req, res) {
    const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
    const withImages = await attachImages(rows);
    res.json({ products: withImages });
}

async function createProduct(req, res) {
    const { slug, name, collection, price, oldPrice, description, badge, stock, isActive } = req.body;
    const files = req.files || [];

    if (files.length === 0) {
        return res.status(400).json({ message: 'Kam se kam ek image upload karo' });
    }

    const coverImage = `/uploads/products/${files[0].filename}`;

    const [result] = await db.query(
        `INSERT INTO products (slug, name, collection, price, old_price, image, description, badge, stock, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            slug.trim(),
            name.trim(),
            collection.trim(),
            price,
            oldPrice || null,
            coverImage,
            description ? description.trim() : null,
            badge ? badge.trim() : null,
            stock !== undefined && stock !== '' ? stock : 100,
            isActive === 'true' || isActive === true || isActive === '1' ? 1 : 0,
        ],
    );

    const productId = result.insertId;
    const values = files.map((file, index) => [productId, `/uploads/products/${file.filename}`, index]);
    await db.query('INSERT INTO product_images (product_id, image_path, sort_order) VALUES ?', [values]);

    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
    const withImages = await attachImages(rows);
    res.status(201).json({ product: withImages[0] });
}

async function updateProduct(req, res) {
    const { id } = req.params;
    const { slug, name, collection, price, oldPrice, description, badge, stock, isActive } = req.body;
    const files = req.files || [];

    const [existingRows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Product not found' });

    let coverImage = existingRows[0].image;

    if (files.length > 0) {
        const [maxRows] = await db.query(
            'SELECT COALESCE(MAX(sort_order), -1) AS maxOrder FROM product_images WHERE product_id = ?',
            [id],
        );
        let nextOrder = maxRows[0].maxOrder + 1;

        const values = files.map((file) => [id, `/uploads/products/${file.filename}`, nextOrder++]);
        await db.query('INSERT INTO product_images (product_id, image_path, sort_order) VALUES ?', [values]);

        const [coverCheck] = await db.query(
            'SELECT image_path FROM product_images WHERE product_id = ? ORDER BY sort_order ASC LIMIT 1',
            [id],
        );
        if (!coverImage && coverCheck[0]) coverImage = coverCheck[0].image_path;
    }

    await db.query(
        `UPDATE products SET
            slug = ?, name = ?, collection = ?, price = ?, old_price = ?,
            image = ?, description = ?, badge = ?, stock = ?, is_active = ?
         WHERE id = ?`,
        [
            slug.trim(),
            name.trim(),
            collection.trim(),
            price,
            oldPrice || null,
            coverImage,
            description ? description.trim() : null,
            badge ? badge.trim() : null,
            stock,
            isActive === 'true' || isActive === true || isActive === '1' ? 1 : 0,
            id,
        ],
    );

    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    const withImages = await attachImages(rows);
    res.json({ product: withImages[0] });
}

async function deleteProduct(req, res) {
    const { id } = req.params;
    const [existingRows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Product not found' });

    // Soft delete — taaki pehle se hui orders ka record na toote
    await db.query('UPDATE products SET is_active = 0 WHERE id = ?', [id]);
    res.json({ message: 'Product removed' });
}

async function deleteProductImage(req, res) {
    const { imageId } = req.params;
    const [rows] = await db.query('SELECT * FROM product_images WHERE id = ?', [imageId]);
    if (!rows[0]) return res.status(404).json({ message: 'Image not found' });

    const filePath = path.join(__dirname, '..', '..', rows[0].image_path.replace(/^\//, ''));
    await db.query('DELETE FROM product_images WHERE id = ?', [imageId]);
    fs.unlink(filePath, () => { });

    res.json({ message: 'Image removed' });
}

// ---------- Orders ----------

async function listOrders(req, res) {
    const [orders] = await db.query(
        `SELECT o.*, u.name AS customer_full_name, u.email AS customer_email
         FROM orders o
         JOIN users u ON u.id = o.user_id
         ORDER BY o.id DESC`,
    );

    if (orders.length === 0) return res.json({ orders: [] });

    const orderIds = orders.map((o) => o.id);
    const [items] = await db.query('SELECT * FROM order_items WHERE order_id IN (?)', [orderIds]);

    const itemsByOrder = {};
    items.forEach((item) => {
        if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
        itemsByOrder[item.order_id].push(item);
    });

    const result = orders.map((o) => ({ ...o, items: itemsByOrder[o.id] || [] }));
    res.json({ orders: result });
}

// ---------- Users ----------

async function listUsers(req, res) {
    const [rows] = await db.query(
        `SELECT id, name, email, role, city, state, pincode, created_at
         FROM users ORDER BY id DESC`,
    );
    res.json({ users: rows });
}

async function createUser(req, res) {
    const { name, email, password, role } = req.body;

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing[0]) return res.status(409).json({ message: 'Is email se pehle se account bana hua hai' });

    const hash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [name.trim(), email.trim().toLowerCase(), hash, role === 'admin' ? 'admin' : 'customer'],
    );

    const [rows] = await db.query(
        'SELECT id, name, email, role, city, state, pincode, created_at FROM users WHERE id = ?',
        [result.insertId],
    );
    res.status(201).json({ user: rows[0] });
}

async function setUserRole(req, res) {
    const { id } = req.params;
    const { role } = req.body;

    if (Number(id) === req.user.id && role !== 'admin') {
        return res.status(400).json({ message: 'Aap khud ko admin se hata nahi sakte' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ message: 'User not found' });

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);

    const [rows] = await db.query(
        'SELECT id, name, email, role, city, state, pincode, created_at FROM users WHERE id = ?',
        [id],
    );
    res.json({ user: rows[0] });
}

module.exports = {
    listProducts, createProduct, updateProduct, deleteProduct, deleteProductImage,
    listOrders,
    listUsers, createUser, setUserRole,
};