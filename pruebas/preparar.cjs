// Extrae del historial de git las versiones publicadas, para probar contra los sitios reales anteriores.
// Sin historial (por ejemplo, desde el ZIP) esas pruebas se omiten y quedan las que usan fixtures/.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const VERSIONES = { v8: '03c0ae2', v200: 'd49b734' };
module.exports = async () => {
  const raiz = path.join(__dirname, '..');
  const git = (...a) => execFileSync('git', a, { cwd: raiz, maxBuffer: 2e7, stdio: ['ignore', 'pipe', 'ignore'] });
  for (const [n, commit] of Object.entries(VERSIONES)) {
    const d = path.join(__dirname, 'resultados', n);
    if (fs.existsSync(path.join(d, 'index.html'))) continue;
    try {
      const l = git('ls-tree', '-r', '--name-only', '-z', '--full-tree', commit).toString().split('\0').filter(f => f && !/^(docs|pruebas)\//.test(f));
      const tmp = d + '-tmp';
      for (const f of l) { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), git('show', commit + ':' + f)); }
      fs.renameSync(tmp, d);
    } catch { console.log('Sin el commit ' + commit + ': se omiten las pruebas que lo necesitan.'); }
  }
};
if (require.main === module) module.exports();
