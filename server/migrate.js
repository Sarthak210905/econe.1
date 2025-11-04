import { createRequire } from 'module';
const require = createRequire(import.meta.url);
import { categories, sampleGrievances } from './mockData.js';

async function migrateToFirestore() {
  try {
    const admin = require('firebase-admin');

    // Initialize similar to firebaseAdmin.js logic
    if (!admin.apps || admin.apps.length === 0) {
      if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        const json = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_JSON, 'base64').toString('utf8'));
        admin.initializeApp({ credential: admin.credential.cert(json) });
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        admin.initializeApp({ credential: admin.credential.applicationDefault() });
      } else {
        admin.initializeApp();
      }
    }

    const firestore = admin.firestore();

    // Create categories if empty
    const catSnap = await firestore.collection('categories').limit(1).get();
    if (catSnap.empty) {
      const batch = firestore.batch();
      categories.forEach((name) => {
        const ref = firestore.collection('categories').doc();
        batch.set(ref, { name });
      });
      await batch.commit();
      console.log('Inserted categories into Firestore');
    } else {
      console.log('Categories already exist in Firestore');
    }

    // Insert sample grievance if none exists
    const gSnap = await firestore.collection('grievances').limit(1).get();
    if (gSnap.empty) {
      const g = sampleGrievances[0];
      const id = 'G' + Date.now();
      await firestore.collection('grievances').doc(id).set({
        grievance_id: id,
        title: g.title,
        description: g.description,
        category: g.category,
        ward_number: g.ward_number || null,
        pin_code: g.pin_code || null,
        priority: g.priority || 'normal',
        anonymous: g.anonymous || 0,
        created_at: new Date().toISOString(),
      });
      console.log('Inserted sample grievance into Firestore');
    } else {
      console.log('Grievances already exist in Firestore');
    }

    console.log('Firestore migration complete');
    process.exit(0);
  } catch (err) {
    console.error('Failed to migrate to Firestore. Make sure firebase-admin is installed and service account credentials are provided.');
    console.error(err && err.message ? err.message : err);
    process.exit(1);
  }
}

// If sqlite-based files still exist or dev wants to run migrate, this script will try Firestore.
migrateToFirestore();
