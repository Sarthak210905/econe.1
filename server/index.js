import express from 'express';
import cors from 'cors';
import firestore from './firebaseAdmin.js';
import { categories, sampleGrievances } from './mockData.js';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory fallback storage when Firestore is not configured
const inMemory = {
  grievances: [...sampleGrievances.map((g) => ({ ...g, grievance_id: 'G' + Date.now() }))],
  categories: [...categories],
};

// Health
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Return categories (Firestore if configured, else mock)
app.get('/api/grievances/categories', async (_req, res) => {
  try {
    if (firestore) {
      const snap = await firestore.collection('categories').get();
      const docs = snap.docs.map((d) => d.data().name).filter(Boolean);
      if (docs.length) return res.json({ categories: docs });
    }
  } catch (e) {
    console.warn('Failed to read categories from Firestore, falling back to mock', e.message || e);
  }
  return res.json({ categories: inMemory.categories });
});

// Create grievance
app.post('/api/grievances/create', async (req, res) => {
  try {
    const data = req.body || {};
    const grievanceId = 'G' + Date.now();

    const payload = {
      grievance_id: grievanceId,
      title: data.title || null,
      description: data.description || null,
      category: data.category || null,
      location: data.location || null,
      address: data.address || null,
      landmark: data.landmark || null,
      ward_number: data.ward_number || data.ward_id || null,
      pin_code: data.pin_code || null,
      priority: data.priority || 'normal',
      anonymous: data.anonymous ? 1 : 0,
      user_id: data.user_id || null,
      photo_url: data.photo_url || null,
      status: 'SUBMITTED',
      created_at: new Date().toISOString(),
    };

    if (firestore) {
      await firestore.collection('grievances').doc(grievanceId).set(payload);
      return res.status(201).json({ message: 'Grievance created', grievance_id: grievanceId });
    }

    // Fallback to in-memory
    inMemory.grievances.unshift(payload);
    return res.status(201).json({ message: 'Grievance created (in-memory)', grievance_id: grievanceId });
  } catch (err) {
    console.error('Create grievance error', err);
    return res.status(500).json({ message: 'Failed to create grievance' });
  }
});

// Track grievance
app.get('/api/grievances/track/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (firestore) {
      // Try by doc id first
      const doc = await firestore.collection('grievances').doc(id).get();
      if (doc.exists) return res.json({ grievance: doc.data() });

      // Otherwise query by grievance_id field
      const q = await firestore.collection('grievances').where('grievance_id', '==', id).limit(1).get();
      if (!q.empty) return res.json({ grievance: q.docs[0].data() });
      return res.status(404).json({ message: 'Grievance not found' });
    }

    const found = inMemory.grievances.find((g) => g.grievance_id === id || String(g.id) === id);
    if (!found) return res.status(404).json({ message: 'Grievance not found' });
    return res.json({ grievance: found });
  } catch (err) {
    console.error('Track error', err);
    return res.status(500).json({ message: 'Failed to retrieve grievance' });
  }
});

// Simple list endpoint for debugging
app.get('/api/grievances/admin/all', async (req, res) => {
  try {
    if (firestore) {
      const snap = await firestore.collection('grievances').orderBy('created_at', 'desc').limit(200).get();
      const rows = snap.docs.map((d) => d.data());
      return res.json({ grievances: rows });
    }

    return res.json({ grievances: inMemory.grievances });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to list grievances' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  if (!firestore) {
    console.log('Firestore not initialized; server is running with in-memory/mock data. To enable Firestore, install firebase-admin and provide credentials.');
  }
});
