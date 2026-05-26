const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, 'api');
const source = path.join(__dirname, 'product-info.js');
const target = path.join(apiDir, 'product-info.js');

if (!fs.existsSync(apiDir)) fs.mkdirSync(apiDir, { recursive: true });
fs.copyFileSync(source, target);
console.log('Magic HQ build complete: created api/product-info.js for Vercel autofill.');
