/* Gli attrezzi del progetto, per lavorarci dove c'è Node: per esempio in una sessione di Claude nel cloud.
   Si scaricano tutti i file della pagina online tenendo le loro cartelle (index.html, prove, sito, strumenti) e da lì:

     node strumenti/progetto.mjs smonta                     da index.html ricava sorgenti/: pagina vuota, guida e moduli
     node strumenti/progetto.mjs monta                      da sorgenti/ rifà index.html e controlla che lo script stia in piedi
     node strumenti/progetto.mjs sito https://indirizzo     da index.html prepara pronto/, la copia per un sito normale;
                                                            dentro c'è anche saso-e-micky.html, il gioco in un file solo

   «smonta» e poi «monta» ridanno la pagina identica, byte per byte. Comanda sempre index.html, la pagina online:
   sorgenti/ e pronto/ sono cartelle di lavoro e non si mettono accanto a lei. Il sito normale riceve solo pronto/. */

const GIUNTA = /^\/\* >>> (\d\d-[a-z0-9-]+\.js) \*\/\n/gm, CODA = '}\n</script>\n</body>', POSTO_GUIDA = '<!--GUIDA-->', POSTO_CODICE = '/*CODICE*/';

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
  return t.replace(riga, () => testa.replace(/\r/g, '').replace(/\n+$/, '').replaceAll('{SITO}', indirizzo.replace(/\/+$/, '')));
}

/* il gioco in un file solo, da scaricare e tenere con sé: niente guida, l'icona è dentro la pagina e non c'è niente da andare a prendere */
export const solo = (html, icona) => sito(html, '<meta name="theme-color" content="#150d2b">\n<link rel="icon" type="image/png" href="data:image/png;base64,' + icona + '">', '');

/* lo script della pagina, da solo: serve a controllare che si legga (un nome dichiarato due volte lo ferma) */
export const script = html => html.slice(html.lastIndexOf('<script>\n') + 9, html.lastIndexOf('\n</script>'));

const argomenti = globalThis.process?.argv || [];
if (/progetto\.mjs$/.test(argomenti[1] || '')) {
  const fs = await import('node:fs'), path = await import('node:path'), vm = await import('node:vm');
  const qui = path.resolve(path.dirname(argomenti[1]), '..'), dove = f => path.join(qui, f), leggi = f => fs.readFileSync(dove(f), 'utf8');
  const scrivi = (f, t) => { fs.mkdirSync(path.dirname(dove(f)), { recursive: true }); fs.writeFileSync(dove(f), t); };
  const [, , cosa, indirizzo] = argomenti;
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
  } else if (cosa === 'sito' && /^https:\/\/[a-z0-9.-]+\/?$/i.test(indirizzo || '')) {
    scrivi('pronto/index.html', sito(leggi('index.html'), leggi('sito/testa.html'), indirizzo));
    scrivi('pronto/saso-e-micky.html', solo(leggi('index.html'), fs.readFileSync(dove('sito/icona-180.png')).toString('base64')));
    // due file per Netlify hanno un nome speciale, e accanto alla pagina online ne portano uno qualunque
    const speciali = { 'headers.txt': '_headers', 'netlify.txt': 'netlify.toml' };
    for (const n of fs.readdirSync(dove('sito'))) if (n !== 'testa.html') fs.copyFileSync(dove('sito/' + n), dove('pronto/' + (speciali[n] || n)));
    console.log('pronto/: ' + fs.readdirSync(dove('pronto')).join(', '));
  } else console.log('Uso: node strumenti/progetto.mjs smonta | monta | sito https://indirizzo-del-sito');
}
