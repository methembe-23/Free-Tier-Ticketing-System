import fetch from "node-fetch";

async function run() {
  const email = "testvip@example.com";
  const baseUrl = "http://localhost:3000";
  
  console.log("1. Registering VIP ticket...");
  const res1 = await fetch(`${baseUrl}/api/admin/register-vip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passkey: "GadziriraTeramira", email, firstName: "Test", lastName: "VIP", phoneNumber: "123", tier: "VIP" })
  });
  const data1 = await res1.json();
  console.log("Register VIP response:", res1.status, data1);
  if (!res1.ok) return;
  const ticketId = data1.ticket.id;
  
  console.log("2. Deleting ticket...", ticketId);
  const res2 = await fetch(`${baseUrl}/api/tickets/${ticketId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passkey: "GadziriraTeramira" })
  });
  console.log("Delete response:", res2.status, await res2.json());
  
  console.log("3. Registering VIP again with same email...");
  const res3 = await fetch(`${baseUrl}/api/admin/register-vip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passkey: "GadziriraTeramira", email, firstName: "Test", lastName: "VIP", phoneNumber: "123", tier: "VIP" })
  });
  const data3 = await res3.json();
  console.log("Register VIP again response:", res3.status, data3);
}

run().catch(console.error);
