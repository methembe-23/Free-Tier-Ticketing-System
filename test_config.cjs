const http = require('http');

const payload = JSON.stringify({ passkey: 'GadziriraTeramira', maxTickets: 100 });

const req = http.request('http://localhost:3000/api/capacity', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': payload.length }
}, (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => {
    console.log("Set capacity:", data);
    
    http.get('http://localhost:3000/api/stats', (res2) => {
      let data2 = '';
      res2.on('data', d => data2 += d);
      res2.on('end', () => console.log("Stats:", data2));
    });
  });
});
req.write(payload);
req.end();
