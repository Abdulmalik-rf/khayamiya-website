// Adds a content fingerprint to the stylesheet, script and icon links in a site's index.html,
// e.g. assets/css/styles.css?v=3f9a1c2b, so browsers fetch the new file after every change.
// Hostinger tells browsers to keep CSS, JS and images for 7 days; without this, visitors who saw
// an earlier version keep the old CSS/JS with the new HTML and the page breaks, and keep the
// old tab icon (browsers hold on to icons even longer than other images).
//
// Run before every deploy:  node tools/version-assets.js site-v2      (folder defaults to site)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = path.join(__dirname, '..', process.argv[2] || 'site');
const page = path.join(dir, 'index.html');
let html = fs.readFileSync(page, 'utf8');

let count = 0;
html = html.replace(/(href|src)="(assets\/(?:css|js)\/[^"?]+\.(?:css|js)|favicon\.ico|assets\/img\/icon[^"?]*)(?:\?v=[^"]*)?"/g, (m, attr, file) => {
  const buf = fs.readFileSync(path.join(dir, file));
  const v = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
  count++;
  return `${attr}="${file}?v=${v}"`;
});

fs.writeFileSync(page, html);
console.log(`Versioned ${count} file link(s) in ${path.relative(process.cwd(), page)}`);
