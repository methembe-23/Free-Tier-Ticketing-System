import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";

const configPath = "./firebase-applet-config.json";
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

try {
  const app = initializeApp({ projectId: firebaseConfig.projectId });
  const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  
  async function check() {
    try {
      const snapshot = await db.collection("tickets").get();
      console.log("Total documents in Admin Firestore:", snapshot.size);
      let t = [];
      snapshot.forEach(doc => {
        t.push({id: doc.id, ...doc.data()});
      });
      fs.writeFileSync("backup_tickets.json", JSON.stringify(t, null, 2));
      console.log("Written to backup_tickets.json!");
    } catch(e) {
      console.error(e);
    }
  }
  check();
} catch(e) {
  console.error("Admin init failed:", e);
}
