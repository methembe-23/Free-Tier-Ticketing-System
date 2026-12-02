import { initializeApp } from "firebase/app";
import { getFirestore, getDocs, collection } from "firebase/firestore/lite";
import fs from "fs";

const configPath = "firebase-applet-config.json";
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function run() {
  const snap = await getDocs(collection(db, "tickets"));
  const emails = {};
  snap.forEach(doc => {
    const data = doc.data();
    if (!emails[data.email]) emails[data.email] = [];
    emails[data.email].push(doc.id);
  });
  let dups = 0;
  for (const [email, ids] of Object.entries(emails)) {
    if (ids.length > 1) {
      console.log(`Duplicate email: ${email} -> ${ids.join(", ")}`);
      dups++;
    }
  }
  console.log(`Found ${dups} duplicates.`);
}

run().catch(console.error);
