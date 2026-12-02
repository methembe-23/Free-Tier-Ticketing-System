const fetch = require('node-fetch');

async function test() {
  try {
    const res = await fetch('http://localhost:3000/api/capacity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passkey: 'GadziriraTeramira', maxTickets: 100 })
    });
    console.log("Capacity set response:", await res.json());

    const statsRes = await fetch('http://localhost:3000/api/stats');
    console.log("Stats after set:", await statsRes.json());
  } catch (e) { console.error(e); }
}
test();
