import express from 'express';
import fetch from 'node-fetch';
import { v4 as uuidv4 } from 'uuid';
import { getOrCreateCart } from '../db.js';

export default function buildApi({ db, config }) {
  const router = express.Router();

  // GET /api/products
  router.get('/products', async (req, res) => {
    try {
      if (config.useFakeStore) {
        try {
          const resp = await fetch('https://fakestoreapi.com/products?limit=10');
          const data = await resp.json();
          const mapped = data.map((d) => ({ id: String(d.id), name: d.title, price: Number(d.price), image: d.image }));
          return res.json(mapped);
        } catch (e) {
          // fall back to DB
        }
      }
      const products = await db.all('SELECT id, name, price, image FROM products');
      res.json(products);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  async function getCartResponse(cartId) {
    const rows = await db.all(`
      SELECT ci.id as cartItemId, ci.qty, p.id as productId, p.name, p.price, p.image
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.cart_id = ?
    `, [cartId]);

    const items = rows.map(r => ({
      id: r.cartItemId,
      productId: r.productId,
      name: r.name,
      price: r.price,
      image: r.image,
      qty: r.qty,
      lineTotal: Number((r.qty * r.price).toFixed(2))
    }));
    const total = Number(items.reduce((acc, i) => acc + i.lineTotal, 0).toFixed(2));
    return { items, total };
  }

  // GET /api/cart
  router.get('/cart', async (req, res) => {
    try {
      const userId = config.mockUserId;
      const cart = await getOrCreateCart(db, userId);
      const payload = await getCartResponse(cart.id);
      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch cart' });
    }
  });

  // POST /api/cart { productId, qty }
  router.post('/cart', async (req, res) => {
    try {
      const { productId, qty } = req.body || {};
      if (!productId || !Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({ error: 'productId and positive integer qty are required' });
      }
      const product = await db.get('SELECT id FROM products WHERE id = ?', [productId]);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      const userId = config.mockUserId;
      const cart = await getOrCreateCart(db, userId);

      const existing = await db.get('SELECT id, qty FROM cart_items WHERE cart_id = ? AND product_id = ?', [cart.id, productId]);
      if (existing) {
        await db.run('UPDATE cart_items SET qty = ? WHERE id = ?', [qty, existing.id]);
      } else {
        await db.run('INSERT INTO cart_items (id, cart_id, product_id, qty) VALUES (?, ?, ?, ?)', [uuidv4(), cart.id, productId, qty]);
      }

      const payload = await getCartResponse(cart.id);
      res.status(201).json(payload);
    } catch (err) {
      res.status(500).json({ error: 'Failed to add to cart' });
    }
  });

  // DELETE /api/cart/:id
  router.delete('/cart/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const userId = config.mockUserId;
      const cart = await getOrCreateCart(db, userId);
      await db.run('DELETE FROM cart_items WHERE id = ? AND cart_id = ?', [id, cart.id]);
      const payload = await getCartResponse(cart.id);
      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: 'Failed to remove cart item' });
    }
  });

  // POST /api/checkout
  router.post('/checkout', async (req, res) => {
    try {
      const { name, email } = req.body || {};
      if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

      const userId = config.mockUserId;
      const cart = await getOrCreateCart(db, userId);
      const { items, total } = await getCartResponse(cart.id);
      if (items.length === 0) return res.status(400).json({ error: 'Cart is empty' });

      const receipt = {
        orderId: uuidv4().slice(0, 8).toUpperCase(),
        timestamp: new Date().toISOString(),
        name,
        email,
        items: items.map(({ id, ...rest }) => rest),
        total
      };

      await db.run('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
      res.json({ receipt });
    } catch (err) {
      res.status(500).json({ error: 'Checkout failed' });
    }
  });

  return router;
}
