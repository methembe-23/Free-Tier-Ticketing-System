import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc } from "firebase/firestore/lite";
import fs from "fs";

const configPath = "./firebase-applet-config.json";
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);

async function check() {
  try {
    const q = collection(db, "tickets");
    const snapshot = await getDocs(q);
    console.log("Total documents in Firestore:", snapshot.size);
    let count = 0;
    snapshot.forEach(docSnap => {
      count++;
    });
    console.log("Counted:", count);
  } catch (e) {
    console.error("Error reading Firestore:", e);
  }
}

check();
