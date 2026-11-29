const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  // Production: credentials provided by Render environment variable
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  // Local development: load local credentials file
  serviceAccount = require("../serviceAccountKey.json");
}

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

console.log("Firebase Admin connected successfully!");

module.exports = { adminApp: app, auth };