const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(path.join(__dirname, '../../client/src'));
console.log('Total files scanned:', files.length);

const lucide = require(path.join(__dirname, '../../client/node_modules/lucide-react'));
const lucideIcons = new Set(Object.keys(lucide));

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const jsxTagMatches = content.match(/<([A-Z][a-zA-Z0-9]+)/g) || [];
  const importedMatches = content.match(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"]/g) || [];
  let importedLucide = new Set();
  importedMatches.forEach(imp => {
    const inside = imp.match(/\{([^}]+)\}/)[1];
    inside.split(',').forEach(id => {
      const parts = id.trim().split(/\s+as\s+/);
      importedLucide.add(parts[0].trim());
    });
  });

  const missing = [];
  jsxTagMatches.forEach(tag => {
    const name = tag.slice(1);
    if (
      lucideIcons.has(name) &&
      !importedLucide.has(name) &&
      !content.includes('function ' + name) &&
      !content.includes('const ' + name) &&
      !content.includes('import ' + name) &&
      !content.includes('class ' + name)
    ) {
      if (!missing.includes(name)) missing.push(name);
    }
  });

  if (missing.length > 0) {
    console.log(`MISSING in ${path.relative(__dirname, f)}: ${missing.join(', ')}`);
  }
});
