// Extrae la versión 8.2.2 publicada, para probar la migración contra el sitio real anterior.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
module.exports = async () => {
  const raiz = path.join(__dirname, '..'), d = path.join(__dirname, 'resultados', 'v8');
  if (fs.existsSync(path.join(d, 'index.html'))) return;
  fs.mkdirSync(d, { recursive: true });
  for (const f of execFileSync('git', ['ls-tree', '-r', '--name-only', '-z', '03c0ae2'], { cwd: raiz }).toString().split('\0').filter(Boolean)) {
    fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true });
    fs.writeFileSync(path.join(d, f), execFileSync('git', ['show', '03c0ae2:' + f], { cwd: raiz, maxBuffer: 2e7 }));
  }
};
