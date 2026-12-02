import { initializeApp } from "firebase/app";
import { getFirestore, getDocs, collection, query, where } from "firebase/firestore/lite";
import fs from "fs";

const configPath = "firebase-applet-config.json";
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function run() {
  const email = "dubememe23@gmail.com";
  const q1 = query(collection(db, "tickets"), where("email", "==", email));
  const snap1 = await getDocs(q1);
  console.log(`Found ${snap1.size} tickets for ${email} in Firestore`);
  snap1.forEach(d => console.log(d.id, d.data()));
}

run().catch(console.error);
