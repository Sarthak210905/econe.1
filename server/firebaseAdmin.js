import { createRequire } from 'module';
const require = createRequire(import.meta.url);

let firestore = null;

try {
  const admin = require('firebase-admin');

  // Try multiple ways to initialize admin SDK depending on environment
  const hasServiceAccountPath = !!process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const hasServiceAccountJson = !!process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!admin.apps || admin.apps.length === 0) {
    try {
      if (hasServiceAccountJson) {
        // support base64 encoded JSON in env var
        const json = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_JSON, 'base64').toString('utf8'));
        admin.initializeApp({ credential: admin.credential.cert(json) });
      } else if (hasServiceAccountPath) {
        // GOOGLE_APPLICATION_CREDENTIALS is supported by google-auth-library
        admin.initializeApp({ credential: admin.credential.applicationDefault() });
      } else {
        // last resort: try default init (may work in GCP environments)
        admin.initializeApp();
      }
      firestore = admin.firestore();
      console.log('Firebase Admin initialized for server');
    } catch (err) {
      console.warn('Failed to initialize Firebase Admin SDK — falling back to mock data. Provide service account via GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON.');
      console.warn(err && err.message ? err.message : err);
      firestore = null;
    }
  } else {
    firestore = admin.firestore();
  }
} catch (err) {
  console.warn('firebase-admin package not installed; server will use mock data. To enable Firestore, install firebase-admin and provide credentials.');
}

export default firestore;
