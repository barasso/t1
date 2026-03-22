import express from 'express';
import db from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, (req: AuthRequest, res) => {
  const { title, description } = req.body;
  const userId = req.user?.id;

  try {
    const stmt = db.prepare('INSERT INTO tickets (userId, title, description) VALUES (?, ?, ?)');
    const info = stmt.run(userId, title, description);
    res.status(201).json({ id: info.lastInsertRowid, userId, title, description, status: 'open' });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/', authenticate, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const role = req.user?.role;

  try {
    if (role === 'support') {
      const tickets = db.prepare(`
        SELECT t.*, u.username as creator
        FROM tickets t
        JOIN users u ON t.userId = u.id
        ORDER BY t.createdAt DESC
      `).all();
      res.json(tickets);
    } else {
      const tickets = db.prepare('SELECT * FROM tickets WHERE userId = ? ORDER BY createdAt DESC').all(userId);
      res.json(tickets);
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/:id/messages', authenticate, (req: AuthRequest, res) => {
  const ticketId = req.params.id;
  const userId = req.user?.id;
  const role = req.user?.role;

  try {
    const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId) as any;
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (role !== 'support' && ticket.userId !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const messages = db.prepare(`
      SELECT m.*, u.username as sender, u.role as senderRole
      FROM messages m
      JOIN users u ON m.senderId = u.id
      WHERE m.ticketId = ?
      ORDER BY m.createdAt ASC
    `).all(ticketId);

    res.json({ ticket, messages });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/:id/messages', authenticate, (req: AuthRequest, res) => {
  const { message } = req.body;
  const ticketId = req.params.id;
  const senderId = req.user?.id;
  const role = req.user?.role;

  try {
    const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId) as any;
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (role !== 'support' && ticket.userId !== senderId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const stmt = db.prepare('INSERT INTO messages (ticketId, senderId, message) VALUES (?, ?, ?)');
    const info = stmt.run(ticketId, senderId, message);

    if (role === 'support' && ticket.status === 'open') {
        db.prepare('UPDATE tickets SET status = ? WHERE id = ?').run('responded', ticketId);
    } else if (role === 'user' && ticket.status === 'responded') {
        db.prepare('UPDATE tickets SET status = ? WHERE id = ?').run('open', ticketId);
    }

    res.status(201).json({ id: info.lastInsertRowid, ticketId, senderId, message });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
