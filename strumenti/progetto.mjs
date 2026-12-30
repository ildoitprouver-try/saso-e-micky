/* Gli attrezzi del progetto, per lavorarci dove c'è Node: per esempio in una sessione di Claude nel cloud.
   Si scaricano tutti i file della pagina online tenendo le loro cartelle (index.html, prove, sito, strumenti) e da lì:

     node strumenti/progetto.mjs smonta                     da index.html ricava sorgenti/: pagina vuota, guida e moduli
     node strumenti/progetto.mjs monta                      da sorgenti/ rifà index.html e controlla che lo script stia in piedi
     node strumenti/progetto.mjs sito https://indirizzo     da index.html prepara pronto/, la copia per un sito normale;
                                                            dentro c'è anche saso-e-micky.html, il gioco in un file solo

   L'indirizzo può avere una sottocartella. Se il sito è su github.io la copia va in pagine/ e non in pronto/, con i file
   che servono a GitHub Pages al posto di quelli per Netlify. E se dopo l'indirizzo c'è un messaggio fra virgolette, la
   copia va anche nel ramo gh-pages, da caricare con «git push origin gh-pages»: per questo serve il repository scaricato
   con git clone. README.md dice come si fa.

   «smonta» e poi «monta» ridanno la pagina identica, byte per byte. Comanda sempre index.html, la pagina online:
   sorgenti/, pronto/ e pagine/ sono cartelle di lavoro e non si mettono accanto a lei. Il sito normale riceve solo la sua. */

const GIUNTA = /^\/\* >>> (\d\d-[a-z0-9-]+\.js) \*\/\n/gm, CODA = '}\n</script>\n</body>', POSTO_GUIDA = '<!--GUIDA-->', POSTO_CODICE = '/*CODICE*/', AVVISO = /(a questo indirizzo:<br><a href=")[^"]+(">)[^<]+/;

/* dove comincia e dove finisce la guida, segni del commento compresi */
function doveGuida(html) {
  const i = html.indexOf('GUIDA AL PROGETTO'), da = html.lastIndexOf('<!--', i), a = html.indexOf('-->', i);
  if (i < 0 || da < 0 || a < 0) throw new Error('Non trovo la guida in cima alla pagina.');
  return [da, a + 3];
}

export function smonta(html) {
  const [da, a] = doveGuida(html), resto = html.slice(0, da) + POSTO_GUIDA + html.slice(a), giunte = [...resto.matchAll(GIUNTA)], fine = resto.lastIndexOf(CODA), moduli = {};
  if (!giunte.length || fine < 0) throw new Error('Non trovo i moduli nella pagina.');
  giunte.forEach((g, i) => { const z = i + 1 < giunte.length ? giunte[i + 1].index : fine; moduli[g[1]] = resto.slice(g.index + g[0].length, z - 1); });
  return {
    pagina: resto.slice(0, giunte[0].index) + POSTO_CODICE + resto.slice(fine),
    guida: html.slice(da + 4, a - 3).replace(/(I FILE, IN ORDINE\n)(?: {2}- .*\n)+/, '$1{INDICE}\n'),
    moduli
  };
}

export function monta({ pagina, guida, moduli }) {
  const nomi = Object.keys(moduli).sort();
  // l'indice della guida viene dalle intestazioni dei moduli
  const indice = nomi.map(n => {
    const testa = []; for (const r of moduli[n].split('\n').slice(1, 8)) { if (r.includes('====')) break; testa.push(r.trim()); }
    return '  - ' + n + ': ' + (/\d\d · (.+)$/.exec(testa.join(' ')) || ['', ''])[1];
  }).join('\n');
  const g = guida.replace('{INDICE}', () => indice);
  if (g.includes('--') || /<\/?(body|script|html)/i.test(g)) throw new Error('La guida non può contenere due trattini di fila o etichette HTML: romperebbe la pagina.');
  return pagina.replace(POSTO_GUIDA, () => '<!--' + g + '-->').replace(POSTO_CODICE, () => nomi.map(n => '/* >>> ' + n + ' */\n' + moduli[n] + '\n').join(''));
}

export function sito(html, testa, indirizzo) {
  const [da, a] = doveGuida(html), t = html.slice(0, da) + html.slice(a + 1), riga = t.split('\n').find(r => r.startsWith('<meta name="claude:search"'));
  if (!riga) throw new Error('Non trovo la riga con la descrizione per Claude.');
  const casa = indirizzo.replace(/\/+$/, ''), pagina = t.replace(riga, () => testa.replace(/\r/g, '').replace(/\n+$/, '').replaceAll('{SITO}', casa));
  // chi apre il gioco con JavaScript spento, per esempio nell'anteprima di un file, trova scritto l'indirizzo di questa copia
  if (!AVVISO.test(pagina)) throw new Error('Non trovo l\'indirizzo nell\'avviso per chi ha JavaScript spento.');
  // in una sottocartella l'indirizzo giusto finisce con la barra: senza, il sito ci deve mandare lui, e senza internet non ci riesce
  const barra = new URL(casa).pathname === '/' ? '' : '/';
  return pagina.replace(AVVISO, (_, a, b) => a + casa + barra + b + casa.replace('https://', '') + barra);
}

/* il gioco in un file solo, da scaricare e tenere con sé: niente guida, l'icona è dentro la pagina e non c'è niente da andare a prendere */
export const solo = (html, icona, indirizzo) => sito(html, '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n<meta name="theme-color" content="#150d2b">\n<link rel="icon" type="image/png" href="data:image/png;base64,' + icona + '">', indirizzo);

/* lo script della pagina, da solo: serve a controllare che si legga (un nome dichiarato due volte lo ferma) */
export const script = html => html.slice(html.lastIndexOf('<script>\n') + 9, html.lastIndexOf('\n</script>'));

const argomenti = globalThis.process?.argv || [];
if (/progetto\.mjs$/.test(argomenti[1] || '')) {
  const fs = await import('node:fs'), path = await import('node:path'), vm = await import('node:vm');
  const qui = path.resolve(path.dirname(argomenti[1]), '..'), dove = f => path.join(qui, f), leggi = f => fs.readFileSync(dove(f), 'utf8');
  const scrivi = (f, t) => { fs.mkdirSync(path.dirname(dove(f)), { recursive: true }); fs.writeFileSync(dove(f), t); };
  const [, , cosa, indirizzo, messaggio] = argomenti;
  if (cosa === 'smonta') {
    if (fs.existsSync(dove('sorgenti'))) throw new Error('La cartella sorgenti/ c\'è già: per non cancellare il lavoro fatto, spostala o eliminala tu.');
    const p = smonta(leggi('index.html')); scrivi('sorgenti/pagina.html', p.pagina); scrivi('sorgenti/guida.txt', p.guida);
    for (const n in p.moduli) scrivi('sorgenti/' + n, p.moduli[n]);
    console.log(Object.keys(p.moduli).length + ' moduli in sorgenti/');
  } else if (cosa === 'monta') {
    const moduli = {}; for (const n of fs.readdirSync(dove('sorgenti'))) if (/^\d\d-[a-z0-9-]+\.js$/.test(n)) moduli[n] = leggi('sorgenti/' + n);
    const html = monta({ pagina: leggi('sorgenti/pagina.html'), guida: leggi('sorgenti/guida.txt'), moduli });
    new vm.Script(script(html), { filename: 'gioco.js' });
    scrivi('index.html', html); console.log('index.html: ' + Object.keys(moduli).length + ' moduli, ' + Math.round(Buffer.byteLength(html) / 1024) + ' KB');
  } else if (cosa === 'sito' && /^https:\/\/[a-z0-9.-]+(\/[a-z0-9._-]+)*\/?$/i.test(indirizzo || '')) {
    const github = new URL(indirizzo).hostname.endsWith('.github.io'), copia = github ? 'pagine' : 'pronto', file = {};
    // su Netlify ai collegamenti verso altri siti le intestazioni dicono di non raccontare da dove si arriva; su GitHub Pages non si possono mettere, e lo dice la pagina
    const testa = leggi('sito/testa.html') + (github ? '<meta name="referrer" content="no-referrer">\n' : '');
    file['index.html'] = sito(leggi('index.html'), testa, indirizzo);
    file['saso-e-micky.html'] = solo(leggi('index.html'), fs.readFileSync(dove('sito/icona-180.png')).toString('base64'), indirizzo);
    // due file sono solo per Netlify e là hanno un nome speciale: accanto alla pagina online ne portano uno qualunque
    const speciali = { 'headers.txt': '_headers', 'netlify.txt': 'netlify.toml' };
    for (const n of fs.readdirSync(dove('sito'))) if (n !== 'testa.html' && n[0] !== '.' && n !== 'Thumbs.db' && !(github && speciali[n])) file[speciali[n] || n] = fs.readFileSync(dove('sito/' + n));
    // a GitHub Pages si dice di servire i file così come sono, senza passarli dal suo programma
    if (github) file['.nojekyll'] = '';
    // solo adesso, con tutti i pezzi in mano, la copia si rifà da capo: ciò che si toglie da sito/ sparisce anche di qui. Le cose nascoste, come .netlify, restano: sono di chi carica
    const c = fs.lstatSync(dove(copia), { throwIfNoEntry: false });
    if (c && !c.isDirectory()) throw new Error(copia + ' non è una cartella vera, e svuotandola si cancellerebbero cose di altri: spostala tu.');
    if (c) for (const n of fs.readdirSync(dove(copia))) if (n[0] !== '.') fs.rmSync(dove(copia + '/' + n), { recursive: true });
    for (const n in file) scrivi(copia + '/' + n, file[n]);
    console.log(copia + '/: ' + Object.keys(file).join(', '));
    if (github && (messaggio || '').trim()) {
      /* un commit con dentro esattamente questi file, dopo l'ultimo che sta su GitHub: si fa senza cambiare ramo e senza toccare main */
      const { execFileSync } = await import('node:child_process'), git = (a, input = '') => execFileSync('git', a, { cwd: qui, input, encoding: 'utf8' }).trim();
      if (git(['rev-parse', '--show-prefix'])) throw new Error('Questa cartella sta dentro un altro repository. Il ramo si prepara in quello del gioco, scaricato con git clone.');
      const prima = git(['ls-remote', 'origin', 'refs/heads/gh-pages']) && (git(['fetch', '-q', 'origin', 'gh-pages']), git(['rev-parse', 'FETCH_HEAD']));
      // se un giorno il sito avrà un dominio suo, GitHub lo scrive nel ramo in un file che si chiama CNAME: quello si tiene
      const dominio = prima && !file.CNAME && git(['ls-tree', prima, 'CNAME']);
      const albero = git(['mktree'], Object.keys(file).map(n => '100644 blob ' + git(['hash-object', '-w', '--no-filters', copia + '/' + n]) + '\t' + n + '\n').join('') + (dominio ? dominio + '\n' : ''));
      const uguale = prima && git(['rev-parse', prima + '^{tree}']) === albero;
      git(['branch', '-f', 'gh-pages', uguale ? prima : git(['commit-tree', albero, ...(prima ? ['-p', prima] : []), '-F', '-'], messaggio.trim() + '\n')]);
      console.log(uguale ? 'Il ramo gh-pages su GitHub ha già questa copia: non c\'è niente da caricare.' : 'Ramo gh-pages pronto. Si carica con: git push origin gh-pages');
    }
  } else { console.log('Uso: node strumenti/progetto.mjs smonta | monta | sito https://indirizzo-del-sito'); process.exitCode = 1; }
}
