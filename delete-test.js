import fetch from "node-fetch";
const res = await fetch("http://localhost:3000/api/tickets/UNSHAKEN-A5D4-GWTH", {
  method: "DELETE",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ passkey: "GadziriraTeramira" })
});
console.log(res.status, await res.json());
