const nodemailer = require('nodemailer');
async function run() {
  const account = await nodemailer.createTestAccount();
  console.log(account);
}
run();
