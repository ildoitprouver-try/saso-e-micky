/* Il robot: gioca da solo tutta la storia, come Saso ('s') o come Micky ('m'), e racconta che cosa ha trovato.
   Serve a provare il gioco dopo una modifica. La pagina del gioco non lo carica: si usa in una copia di prova.
   1. Prima dello script del gioco:  window.requestAnimationFrame = () => 0;
      Così il gioco va avanti solo a comando.
   2. Si carica questo file dopo il gioco e si chiama:
        robot('s', .95, { sec: 60 })                    tutta la storia, dal titolo al titolo
        robot('m', .3, { da: 5, sec: 30 })              da Berlino in poi
        robot('s', .9, { fino: n => n === 'Casa' })     si ferma quando arriva a casa di Saso
        robot('m', .9, { ricordo: [3, 1] })             da «I ricordi», come farebbe una persona: quarto ricordo, seconda tappa
                                                        (la tappa deve essere già aperta nella partita salvata)
   Il secondo numero è la bravura, da 0 a 1. Con incontro: 1 si parte dall'incontro del ricordo «da», con breve: 1 si
   fanno solo tre appuntamenti dell'agenda. Con sfida: 1 gioca la sfida a due (sfida: 2 chiede anche la rivincita), e con
   bravi: { s: .9, m: .4 } i due giocatori hanno bravure diverse. Con album: 1 sfoglia le cartoline già arrivate, con
   album: 14 prima se le regala tutte. Nel risultato, «log» elenca scene attraversate, errori e testi rotti.
   Nei livelli cammina davvero per qualche secondo usando i superpoteri, poi viene portato davanti ad Alfio, se c'è, ci si batte e arriva
   al traguardo. Al Company la sfida la gioca tutta.
   Con da_: [x, y] parte da lì: serve per provare un tratto speciale. Dopo quattro sconfitte usa «Salta »», e con salta: 1 lo usa subito, due volte. */
window.robot = function (chi, bravo, opz = {}) {
  const T = TRE, P = s => T.prova(s), In = T.In, G = T.Game, log = [], testi = new Set(), poteri = new Set(); let prev = '', fr = 0, giri = 0; const t0 = performance.now(), D = opz.dt || 1 / 30;
  const clic = id => { const b = T.UI.list.find(b => b.id === id); if (!b) return 0; In.px = b.x + b.w / 2; In.py = b.y + b.h / 2; In.click = true; In.moved = true; return 1; }, tasto = c => In.q.push({ c, t: G.last + D });
  let scelte = 0, battute = 0, ultima = '', telepatia = 0, prese = [], rivinte = 0; const viste = []; const esiti = [], bravura = bravo;
  const guarda = s => { if (typeof s !== 'string') return; if (/undefined|NaN|\[object|\bnull\b/.test(s) && !testi.has(s)) log.push('TESTO ROTTO: ' + s); testi.add(s); };
  if (opz.da !== undefined) { P("nuovaPartita('" + chi + "')"); for (let j = 0; j < opz.da; j++) { P('Partita.punti[' + j + ']=' + Math.round([25, 25, 10, 20, 15, 5][j] * bravo)); P('Partita.rose[' + j + ']=' + bravo); P('Partita.spec[' + j + ']=' + Math.round(3 * bravo)); } if (opz.da > 4) P('Partita.agenda={cine:3,opera:2,calzini:2,pesce:3,ballo:1}'); T.setScene(opz.incontro ? T.INCONTRI[opz.da]() : new T.Cartello(opz.da)); G.trDir = 0; G.tr = 0; }
  const og = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { guarda(s); return og.call(this, s, ...a); };
  while (performance.now() - t0 < (opz.sec || 60) * 1000) {
    const S = G.sc, n = S.constructor.name, q = S.cmd; fr++;
    if (opz.fino && opz.fino(n, S, P)) break; if (n !== prev) { log.push(n + (S.n !== undefined ? S.n : '') + '@' + (fr * D).toFixed(0)); prev = n; if (n === 'Titolo' && ++giri > 1) break; }
    let vedi = fr % 14 === 0; In.held = {}; if (opz.bravi && S.turno) bravo = opz.bravi[S.turno] ?? bravura;
    if (!G.trDir) {
      if (q && q.k === 'di' && q.s !== ultima) { ultima = q.s; battute++; guarda(q.s); }
      if (n === 'Titolo') { vedi = 1; if (S.t > 1.5) { if (opz.sfida) P('cominciaSfida()'); else if (opz.ricordo && !S.next_) { const [n, f] = opz.ricordo; if (S.vista === 'menu') clic('m-sere'); else if (S.vt < .9) { } else if (S.vista === 'sere') { if (P('Save.d.chi') !== chi) clic('chi-' + chi); else clic('s' + n); } else if (S.vista === 'tappe') clic('t' + (f || 0)); if (G.next) S.next_ = 1; } else if (opz.album) { if (opz.album > 13) P('CARTOLINE.forEach(q => { Save.d.album[q.k] = Save.d.album[q.k] || 1; })'); P('go(() => new Album())'); } else clic('m-nuova'); } }
      else if (n === 'Album') { vedi = 1; if (fr % 4 === 0 && S.t > 1) { if (S.aperta < 0) { if (!S.torna) { if (!viste.length && S.n) clic('c' + T.CARTOLINE.findIndex(q => S.A[q.k])); else clic('indietro'); } } else if (S.grande) { if (!viste.includes(S.aperta + 1)) viste.push(S.aperta + 1); if (viste.length < S.n) clic('poi'); else if (!S.manda_) { S.manda_ = 1; clic('manda'); } else { const f = document.getElementById('spedisci'); if (!f.hidden) { log.push('foglio per mandarla'); P('chiudiSpedisci()'); } else if (S.gt > 1) S.chiudi(); } } } }
      else if (n === 'Sfida' && S.pan) { vedi = 1; if (S.panT > 1.6) { if (fr % 5) { } else if (opz.sfida > 1 && !rivinte) { rivinte = 1; esiti.push(JSON.stringify(T.Gara.esiti)); clic('rivincita'); } else { if (esiti.length <= rivinte) esiti.push(JSON.stringify(T.Gara.esiti)); clic('altitolo'); } } }
      else if (n === 'Scelta') { vedi = 1; if (S.t > 1.2 && !S.scelto) clic('io-' + chi); }
      else if (n === 'Cartello') { if (fr % 5 === 0) In.hit.ok = true; }
      else if (n === 'Livello' || n === 'Company') {
        if (n === 'Company') S.messo = 1;
        if (S.modo === 'ko') { if (S.mt > 1.2) { In.hit.ok = true; S.kk = (S.kk || 0) + 1; } }
        if (S.boss && S.boss.vinto && !S.bv_) { S.bv_ = 1; log.push('Alfio sconfitto@' + (fr * D).toFixed(0) + (S.kk ? ' dopo ' + S.kk + ' sconfitte' : '')); }      /* anche se il traguardo è già scattato */
        if (S.modo === 'gioca') {
          In.held.right = true; const B = S.boss, g = S.pilota && S.pilota();
          if (opz.da_ && !S.da_) { S.da_ = 1; S.p.x = opz.da_[0]; S.p.y = opz.da_[1]; S.camera(1); }
          if (S.tut) { vedi = 1; if (S.tut.t > .6 && fr % 4 === 0) clic('via'); } else if ((opz.salta || S.kk > 3) && S.t > 2) { vedi = 1; if (fr % 9 === 0) { In.px = T.V.W - 86; In.py = 103; In.click = In.moved = true; log.push('salta' + (B && B.st !== 'attesa' ? ' Alfio' : '')); } }
          if (B && B.chiuso || g) { const st = B ? B.st + B.m + B.i : ''; if (st !== S.st_) { S.st_ = st; S.sba_ = Math.random() > bravo; } if (B && B.st === 'parla' && fr % 12 === 0) In.hit.ok = true; In.held = { right: g.vai > 0, left: g.vai < 0, jump: !!g.su && (S.p.vy < 0 || !!S.tratto) }; if (g.salta && S.p.g && (!S.sba_ || B && B.st === 'sfinito')) { In.hit.jump = true; In.held.jump = true; } }
          else if (S.messo && !S.tut) { if (fr % 40 === 0) In.hit.jump = true; }
          else if (S.t < (opz.cammina ?? 9)) { if (fr % 24 < 9) { In.held.jump = true; if (fr % 24 === 0) In.hit.jump = true; } if (!S.pot && !S.spl && S.p.stun <= 0) { S.en = 1; In.hit.power = true; } if (S.pot) poteri.add(S.pot.id); if (S.p.cuori !== undefined && S.p.cuori < 2) S.p.cuori = 3; }
          else if (!S.messo && !S.pot && !S.spl) { S.messo = 1; const m = S.D.meta; S.rose.forEach((r, i) => { if (!r.ok && i / S.rose.length < bravo) { r.ok = true; S.presi++; } }); S.spN = Math.round(3 * bravo); S.colpi = Math.round((1 - bravo) * 9); if (B && !B.vinto) { S.daAlfio(); S.meta0 = 1; continue; } const x = m.x - 420; let best = null; for (const s of S.sol) if (Math.abs(s.y - m.y) < 40 && s.x < m.x - 300 && s.x + s.w > m.x - 420 && (!best || s.w > best.w)) best = s; S.p.x = best ? Math.max(best.x + 30, m.x - 480) : x; S.p.y = best ? best.y : m.y; S.p.vy = 0; S.meta0 = 1; }
        }
        if (S.fine) { if (S.meta0) { S.meta0 = 0; log.push('traguardo a ' + Math.round(S.D.meta.x - S.p.x) + ' dal bordo'); } vedi = 1; if (S.rt > .9 && fr % 4 === 0) clic('avanti'); }
      } else {
        if (S.tut) { vedi = 1; if (S.tut.t > .6) clic('via'); }
        else if (S.esito) { vedi = 1; if (S.esito.t > 1.2) clic('avanti'); }
        else if (S.cartaT !== undefined) { vedi = 1; if (S.cartaT > 1.3) clic('coda'); }
        else if (q && q.k === 'sc') { vedi = 1; if (S.ct > .7) { if (!S.letto && q.op.some(o => o.v) && bravo > .4) { tasto('KeyT'); telepatia++; } else { scelte++; let k = Math.floor(Math.random() * q.op.length); if (bravo > .8) k = q.op.reduce((a, o, i) => (o.v || 0) > (q.op[a].v || 0) ? i : a, 0); else if (bravo < .2) k = q.op.reduce((a, o, i) => (o.v || 0) < (q.op[a].v || 0) ? i : a, 0); tasto('Digit' + (k + 1)); } } }
        else if (n === 'Match' && S.fase === 'carte' && S.gioco) { if (fr % 8 === 0) { const p = S.carte[S.ci]; S.passa(p && (p.chi || p.ultimo) ? 1 : Math.random() < .5 ? 1 : -1); } }
        else if (S.bac) { const b = S.bac; if (b.st === 0 && Math.abs(b.x) < b.z * (bravo > .5 ? .6 : 1.6)) In.hit.ok = true; }
        else if (S.prova) { if (Math.random() < .25) In.hit.ok = true; }
        else if (S.sfi && S.gioco && S.sfi.via) { const Z = S.sfi; if (!Z.fase) { S.sba = S.sba || Array.from({ length: 14 }, () => Math.random() < bravo ? 0 : 60); let i = 0; while (i < 13 && (i + .6) / 14.2 <= Z.u) i++; vedi = fr % 6 === 0; In.px = 400; In.py = 350 + Z.oy + (Z.via(Math.min(1, Z.u + .012)) + S.sba[i]) * Z.k; In.moved = true; } }
        else if (S.cat && S.gioco) { const C = S.cat, L = C.cose.filter(o => C.tipi[o.k].buono && o.vy > 0).sort((a, b) => b.y - a.y)[0]; if (L && Math.random() < .35 + bravo) { In.px = L.x; In.py = 500; In.moved = true; } }
        else if (n === 'Casa' && S.gioco && chi === 's') { if (bravo > .5) { S.chiamaWilliam(); S.ordina(); if (S.cena === 2) S.ritira(); if (S.cena === 3) { S.cena = 4; } } S.k_ = (S.k_ || 0) + 1; if (S.k_ % 12 === 0) { const d = S.cose.find(d => d.n); if (d && Math.random() < bravo) S.sistema(d); } if (bravo < .5) S.t0 -= .06; }
        else if (/^(Rimbalzello|SfidaSassi)$/.test(n) && S.gioco && S.pronto && !S.sasso) { if (fr % 9 === 0) tasto('Space'); }
        else if (/^(Rimbalzello|SfidaSassi)$/.test(n) && S.sasso && !S.sasso.auto) { const s = S.sasso; if (s.fase === 'volo' && !s.ok && !s.bru && Math.abs(s.t + D - s.tc) < D * .51 && Math.random() < .55 + bravo * .5) tasto('Space'); }
        else if (n === 'Ballo' && S.gioco) { for (const o of S.note) if (!o.st && !o.v && Math.abs(o.t - S.pos - D) < D * .55) { o.v = 1; vedi = 1; if (Math.random() < bravo) tasto(o.lato < 0 ? 'ArrowLeft' : o.lato > 0 ? 'ArrowRight' : 'Space'); } }
        else if (n === 'Agenda') { vedi = 1; if (S.t > 1.1 && !S.fatto_) { const A = P('Partita.agenda'), k = ['cine', 'opera', 'calzini', 'pesce', 'ballo'].find(k => !A[k]); if (clic('ag-' + (k && !(opz.breve && S.aperta) ? k : 'berlino'))) S.fatto_ = 1; } }
        else if (n === 'Cinema' && S.G) { for (const b of S.G.b) if (!b.st && b.k && b.t / b.d > .4 && !b.x) { b.x = 1; if (Math.random() < bravo) { const [x, y] = S.via(b); In.taps.push({ x, y, t: 0 }); } } }
        else if (n === 'Opera' && S.G) { if (fr % 4 === 0 && (S.G.st === 'app' && Math.random() < bravo + .1 || Math.random() > bravo + .7)) In.hit.jump = true; }
        else if (n === 'Opera' && S.L) { if (S.L.fase === 'tu' && fr % 6 === 0 && S.L.i < S.L.seq.length) In.hit[['left', 'down', 'up', 'right'][Math.random() < bravo ? S.L.seq[S.L.i] : 0]] = true; }
        else if (/^(Calzini|SfidaCalzini)$/.test(n) && S.K && S.fase === 'gioca') { if (S.sel.length < 2 && fr % 4 === 0) { const L = S.K.map((k, i) => [k, i]).filter(([k]) => !k.via && !k.su); let s; if (S.sel.length && Math.random() < bravo) s = L.find(([k]) => k.k === S.K[S.sel[0]].k); if (!s) { const M = bravo > .5 && !S.sel.length && !S.gara ? L.filter(([k]) => k.k < 6) : L; s = M[Math.floor(Math.random() * M.length)]; } if (s) S.volta(s[1]); } }
        else if (n === 'Sauna' && S.G) { if (fr % 5 === 0 && S.G.T + S.G.v * .5 < S.G.z - 1 && Math.random() < bravo) In.hit.ok = true; }
        else if (n === 'Torre' && S.can && S.can.st === 'cerca') { const d = P('scartoT(Game.sc.can.tx,Game.sc.can.x)'); if (bravo > .5) In.held = { right: d > 60, left: d < -60 }; else S.can.tt = Math.min(S.can.tt, .5); }
        else if (n === 'Torre' && S.conta) { if (Math.abs(S.conta.t + D - S.conta.B[bravo > .5 ? 2 : 1]) < D * .51) In.hit.ok = true; }
        else if (n === 'Torre' && S.duo) { if (fr % 6 === 0) In.hit.ok = true; }
        else if (n === 'Terrore' && S.G) { vedi = fr % 5 === 0; if (S.G.st === 'giu' && S.G.e === null && S.G.t > (1 - bravo) * 1.3) In.hit.ok = true; else if (S.G.st === 'attesa' && Math.random() > .99) In.hit.ok = true; }
        else if (n === 'Titoli') In.held.down = true;
        else if (q && q.k === 'di' && fr % 3 === 0) In.hit.ok = true;
        else if (n === 'Dopo' && S.fine > 2) In.hit.ok = true;
      }
    } else vedi = fr % 4 === 0;
    G.cieco = vedi ? 0 : 1; try { T.step(1, D); } catch (e) { G.cieco = 0; log.push('ERRORE in ' + n + ' ' + (q ? q.k + ':' + (q.s || '') : '') + ' > ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); break; } G.cieco = 0;
  }
  CanvasRenderingContext2D.prototype.fillText = og;
  return { chi, bravo: bravura, ...(opz.sfida ? { sfida: esiti, sfide: P('JSON.stringify(Save.d.sfide)') } : {}), album: P('JSON.stringify(Save.d.album)'), ...(opz.album ? { viste: viste.join() } : {}), log: log.join(' > '), battute, scelte, telepatia, poteri: [...poteri].join(), punti: P('Partita.punti.join("+")'), rose: P('Partita.rose.map(r=>r.toFixed(2)).join()'), viaggio: P('Partita.viaggio'), finito: giri > 1, titolo: P('onorificenza()'), salvato: P('JSON.stringify({top:Save.d.top,topM:Save.d.topM,best:Save.d.best,bestM:Save.d.bestM,sbl:Save.d.sbl,partita:Save.d.partita})'), secondi: ((performance.now() - t0) / 1000).toFixed(0), fotogrammi: fr };
};
