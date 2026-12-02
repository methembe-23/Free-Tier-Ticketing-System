import fetch from "node-fetch";

const email = "test-delete-reregister@example.com";

// 1. Register
console.log("1. Registering...");
const r1 = await fetch("http://localhost:3000/api/register", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({ email, firstName: "Test", lastName: "Delete", phoneNumber: "12345" })
});
const d1 = await r1.json();
console.log(r1.status, d1);
const ticketId = d1.ticket.id;

// 2. Delete
console.log("2. Deleting...", ticketId);
const r2 = await fetch(`http://localhost:3000/api/tickets/${ticketId}`, {
  method: "DELETE",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({ passkey: "GadziriraTeramira" })
});
console.log(r2.status, await r2.json());

// 3. Reregister
console.log("3. Reregistering...");
const r3 = await fetch("http://localhost:3000/api/register", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({ email, firstName: "Test2", lastName: "Delete2", phoneNumber: "54321" })
});
console.log(r3.status, await r3.json());
