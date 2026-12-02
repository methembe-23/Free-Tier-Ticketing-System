const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

// The replacement done in server.ts for Pass Activated might have missed updating the <title> tag for the other two pages which are "Pass Not Found - UNSHAKEN" and "Event Full - UNSHAKEN", which are fine. But let's check if the button class="btn" points to "/" and change it to "Return Home" just in case they wanted that. 

