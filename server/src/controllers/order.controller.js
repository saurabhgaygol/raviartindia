const crypto = require('crypto');
const db = require('../config/db');
const razorpay = require('../config/razorpay');

async function createOrder(req, res) {
    const { customerName, customerPhone, addressLine, city, state, pincode } = req.body;

    const [items] = await db.query(
        `SELECT ci.product_id, ci.qty, p.name, p.price, p.stock
     FROM cart_items ci JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?`,
        [req.user.id],
    );

    if (!items.length) return res.status(400).json({ message: 'Your cart is empty' });

    for (const item of items) {
        if (item.qty > item.stock) {
            return res.status(409).json({ message: `${item.name} has only ${item.stock} in stock` });
        }
    }

    const amount = items.reduce((sum, i) => sum + Number(i.price) * i.qty, 0);
    const amountInPaise = Math.round(amount * 100);

    const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `rcpt_${req.user.id}_${Date.now()}`,
    });

    const [result] = await db.query(
        `INSERT INTO orders
      (user_id, razorpay_order_id, amount, status, customer_name, customer_phone, address_line, city, state, pincode)
     VALUES (?, ?, ?, 'created', ?, ?, ?, ?, ?, ?)`,
        [req.user.id, razorpayOrder.id, amount, customerName, customerPhone, addressLine, city, state, pincode],
    );

    const orderId = result.insertId;
    for (const item of items) {
        await db.query('INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)', [
            orderId,
            item.product_id,
            item.name,
            item.price,
            item.qty,
        ]);
    }

    res.status(201).json({
        orderId,
        razorpayOrderId: razorpayOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
    });
}

async function verifyPayment(req, res) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

    if (expectedSignature !== razorpay_signature) {
        await db.query('UPDATE orders SET status = "failed" WHERE razorpay_order_id = ? AND user_id = ?', [
            razorpay_order_id,
            req.user.id,
        ]);
        return res.status(400).json({ message: 'Payment verification failed' });
    }

    const [[order]] = await db.query('SELECT * FROM orders WHERE razorpay_order_id = ? AND user_id = ?', [
        razorpay_order_id,
        req.user.id,
    ]);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    await db.query(
        'UPDATE orders SET status = "paid", razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ?',
        [razorpay_payment_id, razorpay_signature, order.id],
    );

    const [items] = await db.query('SELECT product_id, qty FROM order_items WHERE order_id = ?', [order.id]);
    for (const item of items) {
        await db.query('UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?', [item.qty, item.product_id]);
    }
    await db.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

    res.json({ message: 'Payment verified, order confirmed', orderId: order.id });
}

async function myOrders(req, res) {
    const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json({ orders });
}

async function getOrder(req, res) {
    const [[order]] = await db.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [
        req.params.id,
        req.user.id,
    ]);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    res.json({ order, items });
}

module.exports = { createOrder, verifyPayment, myOrders, getOrder };