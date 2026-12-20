/*
 * Insère le menu et le pied de page communs dans toutes les pages HTML.
 *
 *   1. Modifier partials/header.html ou partials/footer.html
 *   2. Lancer : node build.js
 *   3. Mettre en ligne les pages HTML (build.js et partials/ restent en local)
 *
 * Dans chaque page, le contenu situé entre <!-- header:debut --> et <!-- header:fin -->
 * (idem pour footer) est remplacé : ne pas le modifier à la main.
 */
const fs = require('fs');
const path = require('path');

const read = (...parts) => fs.readFileSync(path.join(__dirname, ...parts), 'utf8');
const toLf = (text) => text.replace(/\r\n/g, '\n');

const partials = {
  header: toLf(read('partials', 'header.html')).trim(),
  footer: toLf(read('partials', 'footer.html')).trim()
};

function insert(html, name, content, file) {
  const start = `<!-- ${name}:debut -->`;
  const end = `<!-- ${name}:fin -->`;
  const before = html.split(start);
  const after = html.split(end);
  if (before.length !== 2 || after.length !== 2 || html.indexOf(end) < html.indexOf(start)) {
    throw new Error(`${file} : il faut un seul ${start} suivi d'un seul ${end}`);
  }
  return `${before[0]}${start}\n    ${content}\n    ${end}${after[1]}`;
}

const files = fs.readdirSync(__dirname).filter((file) => file.endsWith('.html'));

// Toutes les pages sont préparées avant d'écrire : en cas d'erreur, rien n'est modifié.
const results = files.map((file) => {
  const source = read(file);
  // Signale la page courante dans le menu.
  const href = file === 'index.html' ? '/' : file;
  const header = partials.header.replace(
    `<li><a href="${href}">`,
    () => `<li><a href="${href}" aria-current="page">`
  );
  let html = insert(toLf(source), 'header', header, file);
  html = insert(html, 'footer', partials.footer, file);
  if (source.includes('\r\n')) html = html.replace(/\n/g, '\r\n');
  return { file, html, changed: html !== source };
});

for (const { file, html, changed } of results) {
  if (changed) fs.writeFileSync(path.join(__dirname, file), html);
  console.log(`${changed ? 'mis à jour' : 'inchangé  '}  ${file}`);
}
