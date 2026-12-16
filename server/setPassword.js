import { setOwnerPassword } from './auth.js';

const newPass = process.argv[2];
if (!newPass) {
  console.error('Usage: npm run set-password -- <new-password>');
  process.exit(1);
}

setOwnerPassword(newPass);
console.log('Owner password updated successfully.');
