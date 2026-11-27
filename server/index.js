import express from 'express';
import mongoose from 'mongoose';
import { appendFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validateLead } from './validate.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5050;
const { MONGODB_URI } = process.env;

const Lead = mongoose.model(
  'Lead',
  new mongoose.Schema(
    { name: String, email: String, phone: String, service: String, message: String },
    { timestamps: true },
  ),
);

if (MONGODB_URI) {
  await mongoose.connect(MONGODB_URI);
  console.log('MongoDB connected');
} else {
  // shortcut: without MONGODB_URI leads go to server/data/leads.jsonl, set the env var before going live
  console.warn('MONGODB_URI not set, saving leads to server/data/leads.jsonl');
}

async function saveLead(data) {
  if (MONGODB_URI) return Lead.create(data);
  await mkdir(path.join(dir, 'data'), { recursive: true });
  await appendFile(path.join(dir, 'data', 'leads.jsonl'), JSON.stringify({ ...data, createdAt: new Date() }) + '\n');
}

const app = express();
app.use(express.json({ limit: '20kb' }));

app.post('/api/leads', async (req, res) => {
  if (req.body?.website) return res.status(201).json({ ok: true }); // honeypot: bots fill the hidden field
  const { data, errors } = validateLead(req.body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });
  try {
    await saveLead(data);
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error('Failed to save lead', err);
    res.status(500).json({ ok: false, error: 'Could not save your message. Please email support@oshads.com.' });
  }
});

// Production: serve the built React app.
const dist = path.join(dir, '..', 'client', 'dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

// HOST=127.0.0.1 in production keeps the API private behind nginx.
app.listen(PORT, process.env.HOST, () => console.log(`OSHADS server on ${process.env.HOST || 'localhost'}:${PORT}`));
