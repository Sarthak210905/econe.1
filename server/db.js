// This file previously provided a sqlite3-based database helper.
// Project now uses Firebase (Firestore). Keep this shim to avoid import errors
// in environments where the sqlite files may remain. If you don't need it,
// feel free to remove this file.

export function openDatabase() {
  throw new Error('SQLite integration removed. Please use Firebase (firebase-admin) or remove references to server/db.js');
}

export const DB_PATH = null;
