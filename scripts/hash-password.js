// Generate the value for APP_PASSWORD_HASH from the admin password.
//
// The bcrypt hash is base64-encoded so its '$' characters don't get mangled by
// env-var expansion in .env / Next / docker-compose.
//
// Usage:  node scripts/hash-password.js 'your-password'
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hash-password.js 'your-password'");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log(Buffer.from(hash, 'utf8').toString('base64'));
