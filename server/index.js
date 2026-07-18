import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { sendContactEmail } from './mailer.js';
import { validateContact } from './validateContact.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

// Throttle the contact endpoint so the mailbox/SMTP quota can't be spammed.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { error: 'Too many messages sent — please try again later.' },
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, message } = req.body ?? {};

  const errors = validateContact({ name, email, message });
  if (errors.length) {
    return res.status(400).json({ error: errors.join(' ') });
  }

  try {
    await sendContactEmail({ name: name.trim(), email: email.trim(), message: message.trim() });
    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Failed to send contact email:', err);
    res.status(502).json({ error: 'Could not send the message right now. Please try again shortly.' });
  }
});

app.listen(PORT, () => {
  console.log(`Contact API listening on http://localhost:${PORT}`);
});
