import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { v4 as uuidv4 } from 'uuid';

export async function createDb() {
  const db = await open({ filename: './vibe.sqlite', driver: sqlite3.Database });

  await db.exec(`PRAGMA foreign_keys = ON;`);
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS carts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      cart_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      qty INTEGER NOT NULL CHECK(qty > 0),
      FOREIGN KEY(cart_id) REFERENCES carts(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  const row = await db.get('SELECT COUNT(*) as c FROM products');
  if (row.c === 0) {
    const seed = [
      { name: 'Vibe Tee', price: 19.99, image: 'https://picsum.photos/seed/tee/400/300' },
      { name: 'Vibe Hoodie', price: 49.99, image: 'https://picsum.photos/seed/hoodie/400/300' },
      { name: 'Coffee Mug', price: 9.99, image: 'https://picsum.photos/seed/mug/400/300' },
      { name: 'Sticker Pack', price: 4.99, image: 'https://picsum.photos/seed/stickers/400/300' },
      { name: 'Water Bottle', price: 14.99, image: 'https://picsum.photos/seed/bottle/400/300' },
      { name: 'Cap', price: 12.99, image: 'https://picsum.photos/seed/cap/400/300' },
      { name: 'Notebook', price: 7.49, image: 'https://picsum.photos/seed/notebook/400/300' },
      { name: 'Backpack', price: 59.0, image: 'https://picsum.photos/seed/backpack/400/300' }
    ];
    for (const p of seed) {
      await db.run('INSERT INTO products (id, name, price, image) VALUES (?, ?, ?, ?)', [uuidv4(), p.name, p.price, p.image]);
    }
  }

  return db;
}

export async function getOrCreateCart(db, userId) {
  let cart = await db.get('SELECT * FROM carts WHERE user_id = ?', [userId]);
  if (!cart) {
    const id = uuidv4();
    const created_at = new Date().toISOString();
    await db.run('INSERT INTO carts (id, user_id, created_at) VALUES (?, ?, ?)', [id, userId, created_at]);
    cart = { id, user_id: userId, created_at };
  }
  return cart;
}
