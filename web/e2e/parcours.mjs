// Parcourt l'application dans Chrome, comme un élève. Lancé par lancer.sh : node parcours.mjs DOSSIER [suite]
// Le compte simulé vient de ?u= : new (nouveau), adv (avancé), adm… (administrateur), out (sans compte).
import { writeFileSync } from 'fs'
import { spawn } from 'child_process'
const S = process.argv[2],
  U = 'http://localhost:5999',
  w = (ms) => new Promise((r) => setTimeout(r, ms))
const c = spawn(process.env.CHROME, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + S + '/ch-cdp', 'about:blank'], {
  stdio: 'ignore',
})
let v
for (let i = 0; i < 50; i++) {
  try {
    v = await (await fetch('http://127.0.0.1:9333/json/version')).json()
    break
  } catch {
    await w(200)
  }
}
const ws = new WebSocket(v.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const p = {},
  errs = []
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (p[m.id]) p[m.id](m.result ?? m.error)
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
}
const q = (method, params = {}, sessionId) =>
  new Promise((r) => {
    p[++id] = r
    ws.send(JSON.stringify({ id, method, params, sessionId }))
  })
const shots = [],
  checks = []
async function page(dark, lang = 'fr') {
  const { browserContextId } = await q('Target.createBrowserContext')
  const { targetId } = await q('Target.createTarget', { url: 'about:blank', browserContextId })
  const { sessionId: s } = await q('Target.attachToTarget', { targetId, flatten: true })
  await q('Runtime.enable', {}, s)
  await q('Page.enable', {}, s)
  await q(
    'Page.addScriptToEvaluateOnNewDocument',
    { source: `try{localStorage.getItem('eclaircie.lang')||localStorage.setItem('eclaircie.lang','${lang}')}catch{}` },
    s,
  )
  await q('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }, s)
  if (dark) await q('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] }, s)
  const ev = async (x) => (await q('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, s)).result?.value
  const P = {
    ev,
    s,
    open: (u) => q('Page.navigate', { url: U + u }, s),
    wait: async (x, n = '') => {
      for (let i = 0; i < 60; i++) {
        if (await ev(`!!(${x})`)) return true
        await w(150)
      }
      throw Error('attente : ' + (n || x) + ' @' + (await ev('location.hash+" "+document.body.innerText.slice(0,200)')))
    },
    click: async (t) => {
      const f = `[...document.querySelectorAll('button,a')].find(b=>!b.disabled&&b.offsetParent!==null&&b.innerText.includes(${JSON.stringify(t)}))`
      await P.wait(f, t)
      await ev(f + '.click()')
      await w(250)
    },
    answer: async () => {
      await P.wait(
        "document.querySelector('.option input')&&[...document.querySelectorAll('.dock button')].some(b=>b.innerText==='Valider')",
      )
      await ev(
        "(()=>{const n=+(document.querySelector('legend').textContent.match(/\\d/)||[1])[0];[...document.querySelectorAll('.option input')].slice(0,n).forEach(i=>i.click())})()",
      )
      await w(120)
      await P.click('Valider')
    },
    has: async (n, x) => checks.push([n, await ev(`!!(${x})`)]),
    lent: async (n, x) => {
      let ok = false
      for (let i = 0; i < 20 && !ok; i++) {
        ok = await ev(`!!(${x})`)
        if (!ok) await w(150)
      }
      checks.push([
        ok
          ? n
          : n +
            ' ' +
            (await ev(
              "location.href+' | '+(document.querySelector('.search input')||{}).value+' | '+document.querySelector('main')?.innerText.slice(0,300)",
            )),
        ok,
      ])
    },
    shot: async (n) => {
      await w(500)
      checks.push([n + ' sans débordement', await ev('document.documentElement.scrollWidth<=innerWidth')])
      writeFileSync(`${S}/u-${n}.png`, Buffer.from((await q('Page.captureScreenshot', {}, s)).data, 'base64'))
      shots.push(n)
    },
  }
  return P
}
const T = 'document.body.innerText'
const run = {
  async nav() {
    const P = await page()
    await q('Emulation.setTouchEmulationEnabled', { enabled: true }, P.s)
    const H = (x) => `(location.hash==='#/${x}')`,
      Y = 'Math.round(scrollY)'
    const drag = async (x0, y0, x1, y1, hold = 0) => {
      const pt = (x, y) => [{ x, y }]
      await q('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) }, P.s)
      for (let i = 1; i <= 8; i++) {
        await q('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8) }, P.s)
        await w(16)
      }
      if (hold) return
      await q('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, P.s)
      await w(500)
    }
    const link = async (h) => {
      await P.wait(`document.querySelector('main a[href="#/${h}"]')`)
      await P.ev(`document.querySelector('main a[href="#/${h}"]').click()`)
      await P.wait(H(h))
      await w(450)
    }
    const tab = async (h) => {
      await P.ev(`document.querySelector('.tabs a[href="#/${h}"]').click()`)
      await w(600)
    }
    const near = (n, y) => P.has(n + ' (attendu ' + y + ', lu ' + 0 + ')', `Math.abs(scrollY-${y})<4`)
    // 1 et 2 : retour, position
    await P.open('/?u=admN#/faq')
    await P.wait("document.querySelectorAll('.topic').length===32")
    await P.ev('scrollTo(0,1500)')
    await w(200)
    const y = await P.ev(Y)
    await link('faq/kms')
    await P.has('page ouverte en haut', 'scrollY===0')
    await P.ev("document.querySelector('.head .back').click()")
    await P.wait(H('faq'))
    await w(500)
    await near('lien retour : position rendue', y)
    const n0 = await P.ev('history.length')
    await link('faq/kms')
    await P.ev('history.back()')
    await P.wait(H('faq'))
    await w(500)
    await near('retour système : position rendue', y)
    await P.has("pas d'étape en trop", `history.length===${n0}`)
    // voisines sans empiler
    await link('faq/kms')
    await P.ev("document.querySelector('.head .turn a:last-child').click()")
    await P.wait('!' + H('faq/kms'))
    await w(500)
    await P.has('FAQ voisine', "location.hash.startsWith('#/faq/')")
    await P.ev('history.back()')
    await P.wait(H('faq'))
    await w(500)
    await near('voisine puis retour : la liste', y)
    // compact
    await link('faq/vpc')
    await P.has(
      'titre compact caché en haut',
      "!document.querySelector('.compact').dataset.shown&&getComputedStyle(document.querySelector('.compact')).visibility==='hidden'",
    )
    await P.ev('scrollTo(0,1200)')
    await w(500)
    await P.has(
      'titre compact visible',
      "getComputedStyle(document.querySelector('.compact')).visibility==='visible'&&document.querySelector('.compact').innerText.includes('VPC')",
    )
    await P.has(
      'étapes sous le titre compact',
      "document.querySelector('.stick').getBoundingClientRect().top>=document.querySelector('.compact').getBoundingClientRect().bottom",
    )
    await P.has('cibles du titre compact', "[...document.querySelectorAll('.compact a')].every(a=>a.offsetWidth>=44&&a.offsetHeight>=44)")
    await P.shot('nav-compact')
    // 6 : glisser entre les étapes
    const part = (n) => `[...document.querySelectorAll('.parts button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')===${n}`
    await drag(330, 500, 120, 505)
    await P.has('glisser à gauche : Choisir', part(1))
    await P.has(
      'étape ouverte à son début',
      "(r=>r.top>=document.querySelector('.stick').getBoundingClientRect().bottom-2&&r.top<250)(document.querySelector('.stick + .lead').getBoundingClientRect())",
    )
    await P.shot('nav-choisir')
    await drag(60, 500, 280, 505)
    await P.has('glisser à droite : Comprendre', part(0))
    await drag(60, 500, 280, 505)
    await P.has('rien avant Comprendre', part(0))
    await drag(5, 500, 280, 505)
    await P.has('bord gauche laissé au téléphone', part(0))
    await drag(330, 500, 290, 505)
    await P.has('petit geste lent ou court', "document.querySelector('.stick ~ section').getBoundingClientRect().left>=0")
    await P.ev('scrollTo(0,900)')
    await w(200)
    await drag(200, 600, 205, 300)
    await P.has('défiler reste défiler', part(0) + '&&scrollY>950')
    // 3 : onglets avec mémoire
    await P.ev("document.querySelectorAll('.parts button')[2].click()")
    await w(300)
    await P.ev("document.querySelector('.stack')&&0;scrollTo(0,700)")
    await w(200)
    const y2 = await P.ev(Y)
    await tab('')
    await P.has('accueil', H(''))
    await tab('faq')
    await P.has('onglet FAQ : retour à VPC', H('faq/vpc'))
    await P.has('à la même étape', part(2))
    await near('à la même hauteur', y2)
    await tab('faq')
    await w(500)
    await P.has('onglet actif : haut de page', 'scrollY<5&&' + H('faq/vpc'))
    await tab('faq')
    await P.has('puis la liste', H('faq'))
    await near('liste à sa place', y)
    // réponse dépliée retrouvée
    await link('faq/iam')
    await P.ev("document.querySelectorAll('.parts button')[1].click()")
    await w(300)
    await P.ev("document.querySelectorAll('main details')[2].open=true")
    await w(400)
    await P.ev('scrollTo(0,600)')
    await w(200)
    const y3 = await P.ev(Y)
    await tab('examen')
    await tab('faq')
    await P.has('réponse encore ouverte', "document.querySelectorAll('main details')[2]?.open")
    await near('hauteur avec réponse ouverte', y3)
    // rechargement
    await P.ev('location.reload()')
    await w(800)
    await P.wait("document.querySelector('.stick')")
    await w(600)
    await P.has('rechargement : même page', H('faq/iam'))
    // 4 et 5 : feuilles
    await tab('examen')
    await P.wait("document.querySelector('.cert')")
    const open = async () => {
      await P.ev("[...document.querySelectorAll('.cert')].find(b=>b.offsetParent).click()")
      await P.wait("document.querySelector('dialog[open]')")
      await w(300)
    }
    const shut = "!document.querySelector('dialog')&&" + H('examen')
    await open()
    await P.shot('nav-feuille')
    await P.ev('history.back()')
    await w(500)
    await P.has('retour ferme la feuille', shut)
    await open()
    const L = await P.ev('history.length')
    await P.click('Fermer')
    await w(300)
    await P.has('bouton ferme la feuille', shut + '&&!history.state.layer')
    await open()
    const top = await P.ev("document.querySelector('dialog').getBoundingClientRect().top")
    await drag(195, top + 12, 195, top + 190)
    await P.has('tirer ferme la feuille', shut)
    await open()
    await drag(195, top + 12, 195, top + 45)
    await P.has(
      'petit geste : la feuille reste',
      "document.querySelector('dialog[open]')&&Math.abs(document.querySelector('dialog').getBoundingClientRect().top-" +
        top +
        ")<3||!document.querySelector('dialog')",
    )
    await P.ev("document.querySelector('dialog')?.close()")
    await w(300)
    await open()
    await P.ev("document.querySelector('dialog').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:100,clientY:50}))")
    await w(300)
    await P.has('appui à côté ferme la feuille', shut)
    await P.ev('history.back()')
    await w(600)
    await P.has('puis retour quitte la page', '!' + H('examen'))
    // 7 : cartes
    await P.ev("location.hash='#/parcours'")
    await P.wait(H('parcours'))
    await w(500)
    await P.ev("location.hash='#/cartes/iam'")
    await P.wait("document.querySelector('.card')")
    await w(400)
    await drag(200, 350, 380, 355)
    await P.has('carte non retournée : pas de geste', "document.querySelectorAll('.dots .right').length===0")
    await P.click('Voir la réponse')
    await w(300)
    await drag(120, 350, 230, 352, 1)
    await P.shot('nav-carte')
    await q('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, P.s)
    await w(600)
    await P.has('à droite : je savais', "document.querySelectorAll('.dots .right').length===1")
    await P.click('Voir la réponse')
    await w(300)
    await drag(300, 350, 120, 355)
    await P.has('à gauche : à revoir', "document.querySelectorAll('.dots .wrong').length===1")
    await P.has('carte suivante en place', "Math.abs(document.querySelector('.card').getBoundingClientRect().left-16)<2")
    await P.ev("document.querySelector('.close').click()")
    await P.wait(H('parcours'))
    await P.ev('history.back()')
    await w(500)
    await P.has('la série ne revient pas', "!location.hash.includes('cartes')")
    // 8 : sens du glissement
    await P.ev("location.hash='#/faq'")
    await P.wait(H('faq'))
    await w(500)
    await link('faq/s3')
    await P.has('avance vers la droite', "document.documentElement.dataset.nav==='forward'")
    await P.ev("document.querySelector('.head .back').click()")
    await P.wait("document.documentElement.dataset.nav==='back'")
    await P.has('recule', 'true')
    await w(500)
    await P.ev(
      "window.__v=[document.visibilityState,!!document.startViewTransition,matchMedia('(prefers-reduced-motion: reduce)').matches];(o=>{document.startViewTransition=f=>{const v=o.call(document,f);v.ready.then(()=>{const a=document.getAnimations({subtree:true});__v.push(document.documentElement.dataset.nav,getComputedStyle(document.documentElement,'::view-transition-new(root)').animation,a.map(x=>x.effect.pseudoElement+' '+x.animationName));a.forEach(x=>{x.pause();x.currentTime=70})},e=>__v.push('échec '+e));return v}})(document.startViewTransition)",
    )
    await q('Page.bringToFront', {}, P.s)
    await P.ev('document.querySelector(\'main a[href="#/faq/rds"]\').click()')
    await w(700)
    await P.has(
      'glissement réellement animé',
      "JSON.stringify(__v).includes('new(root) from-right')&&JSON.stringify(__v).includes('old(root) to-left')",
    )
    writeFileSync(`${S}/u-nav-glisse.png`, Buffer.from((await q('Page.captureScreenshot', {}, P.s)).data, 'base64'))
    const E = await page(1)
    await E.open('/?u=admE#/')
    await E.wait("document.querySelector('.tabs')")
    await E.ev('document.querySelector(\'.tabs a[href="#/examen"]\').click()')
    await E.click('Format court')
    await E.wait("document.querySelector('dialog[open]')")
    await E.click('Lancer le chronomètre')
    await E.wait("document.querySelector('.clock')&&!document.querySelector('dialog')")
    await w(300)
    await E.ev("document.querySelector('.counter').click()")
    await E.wait("document.querySelector('dialog[open]')")
    await w(200)
    await E.ev('history.back()')
    await w(500)
    await E.has('examen : retour ferme la grille sans quitter', "document.querySelector('.clock')&&!document.querySelector('dialog')")
    await E.ev("document.querySelector('.close').click()")
    await w(600)
    await E.has('quitter examen', "location.hash==='#/examen'")
    await E.ev('history.back()')
    await w(600)
    await E.has('puis accueil, sans feuille fantôme', "['#/',''].includes(location.hash)&&!document.querySelector('dialog')")
    // bureau : changer de certification sur une FAQ
    const D = await page()
    await q('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, D.s)
    await D.open('/?u=admM#/faq/vpc')
    await D.wait("document.querySelector('.stick')")
    await D.ev('scrollTo(0,1200)')
    await w(300)
    await D.has('pas de titre compact sur ordinateur', "getComputedStyle(document.querySelector('.compact')).display==='none'")
    await D.ev("document.querySelector('.tabs .cert').click()")
    await D.click('Google Cloud')
    await w(700)
    await D.has('changement de certification tenu', "document.documentElement.dataset.cert==='pca'")
    await D.has('FAQ de la nouvelle certification', "location.hash==='#/faq'")
  },
  async cote() {
    const N =
      "[...document.querySelectorAll('.objects > div')].filter(d=>d.querySelector('.side')).map(d=>d.querySelector('[lang=en]').innerText)"
    let k = 0
    for (const [lang, dark, w0, label] of [
      ['fr', 0, 390, 'Côté client'],
      ['en', 1, 320, 'Customer side'],
      ['fr', 0, 1440, 'Côté client'],
    ]) {
      const P = await page(dark, lang)
      await q(
        'Emulation.setDeviceMetricsOverride',
        { width: w0, height: w0 > 900 ? 900 : 844, deviceScaleFactor: 1, mobile: w0 < 900 },
        P.s,
      )
      for (const [t, n] of [
        ['hybride', 5],
        ['stockage', 4],
        ['conteneurs', 2],
        ['migration', 2],
        ['gcp-mig', 1],
        ['gcp-gcs', 1],
        ['vpc', 0],
      ]) {
        await P.open('/?u=admC&c=' + ++k + '#/faq/' + t)
        await P.wait("location.search==='?u=admC&c=" + k + "'&&document.querySelectorAll('.objects dt').length>5")
        await P.has(`${t} ${w0} : ${n} ressources`, `${N}.length===${n}`)
        await P.has(`${t} ${w0} légende`, `document.querySelectorAll('.hint .side').length===${n ? 1 : 0}`)
        await P.has(
          `${t} ${w0} libellé`,
          `[...document.querySelectorAll('.side')].every(e=>e.innerText==='${label}'&&e.getBoundingClientRect().right<=innerWidth)`,
        )
        if (t === 'hybride') {
          await P.has('customer gateway sans marque', `!${N}.includes('Customer gateway')&&${N}.includes('Customer gateway device')`)
          await P.shot('cote-h-' + w0)
          await P.ev("[...document.querySelectorAll('.objects .side')][0].scrollIntoView({block:'center'})")
          await P.shot('cote-' + w0)
        }
      }
    }
  },
  async nouveau() {
    const P = await page()
    await P.open('/?u=new')
    await P.wait(T + ".includes('Bienvenue')")
    await P.shot('1-accueil-nouveau')
    await P.click('Faire le test de niveau')
    for (let i = 0; i < 10; i++) {
      await P.answer()
      if (!i) {
        await P.has('contrôle daté sur la correction', "!!document.querySelector('.takeaway .check')")
        await P.ev("document.querySelector('.takeaway .check').scrollIntoView({block:'center'})")
        await P.shot('35b-controle')
      }
      await P.click(i < 9 ? 'Question suivante' : 'Voir le bilan')
    }
    await P.wait(T + ".includes('Ton point de départ')")
    await P.has('bilan par domaine', T + ".includes('Commencer par')")
    await P.shot('2-niveau')
  },
  async reprise() {
    const P = await page(1)
    await P.open('/#/domaines')
    await P.wait("document.querySelector('.domain')")
    await P.ev("document.querySelectorAll('.domain')[2].click()")
    for (let i = 0; i < 2; i++) {
      await P.answer()
      await P.click('Question suivante')
    }
    await P.ev("document.querySelector('.close').click()")
    await w(500)
    await P.has('retour aux domaines', "location.hash==='#/domaines'")
    await P.ev("location.hash='#/'")
    await P.wait(T + ".includes('Reprendre')")
    await P.has('question 3 sur 10', T + ".includes('Question 3 sur 10')")
    await P.has('programme du jour', T + ".includes('3 questions')&&" + T + ".includes('environ')")
    await P.has('un seul bouton principal', "document.querySelectorAll('.home .primary').length===0")
    await P.shot('3-accueil')
    await P.click('Reprendre')
    await P.wait(T + ".includes('3 sur 10')")
    await P.has('reprise à la question 3', "document.querySelectorAll('.dots .right,.dots .wrong').length===2")
  },
  async sujet() {
    const P = await page()
    await P.open('/#/sujets')
    await P.wait("document.querySelector('.search input')&&document.querySelector('.list .topic')")
    await P.shot('4-services')
    await P.ev(
      "(()=>{const i=document.querySelector('.search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'Kafka');i.dispatchEvent(new Event('input',{bubbles:true}))})()",
    )
    await w(300)
    await P.has(
      'recherche Kafka',
      "[...document.querySelectorAll('.list .topic')].some(a=>a.innerText.includes('Kinesis'))&&document.querySelectorAll('.list .topic').length<4",
    )
    await P.ev("location.hash='#/sujets/lambda'")
    await P.click('Nouvelles')
    await P.shot('5-sujet')
    await P.ev("document.querySelector('.list a.topic').click()")
    await P.answer()
    const a = await P.ev('location.hash')
    await P.has('indices surlignés', "document.querySelector('.stem mark')")
    await P.shot('6-correction')
    await P.ev("document.querySelector('.takeaway').scrollIntoView()")
    await P.shot('7-retenir')
    await P.click('FAQ : Lambda')
    await P.wait("document.querySelector('dialog[open] .parts')")
    await P.ev("document.querySelectorAll('dialog .parts button')[1].click()")
    await P.wait("document.querySelector('dialog[open] details')")
    await P.ev("document.querySelector('dialog details').open=true")
    await P.shot('8-faq')
    await P.click('Revenir à la correction')
    await P.click('Question suivante')
    await w(400)
    checks.push(['question suivante du sujet', a !== (await P.ev('location.hash'))])
    await P.open('/?x=1#/session/question/d1-07/conteneurs')
    await P.wait("document.querySelectorAll('.option').length===5")
    await P.ev("[...document.querySelectorAll('.option input')].slice(0,3).forEach(i=>i.click())")
    await w(200)
    for (let k = 0; k < 1; k++) await P.ev("document.querySelectorAll('.option input')[2].click()")
    await w(200)
    await P.has('message choix en trop', T + ".includes('2 réponses au plus')")
  },
  async faq() {
    const P = await page()
    await P.open('/#/')
    await P.wait("document.querySelector('.tabs')")
    await P.ev("[...document.querySelectorAll('.tabs a')].find(a=>a.innerText.includes('FAQ')).click()")
    await P.wait("document.querySelectorAll('.topic').length===32")
    await P.shot('12-faq')
    const type = (v) =>
      P.ev(
        `(()=>{const i=document.querySelector('.search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify('')}+${'`'}+v+${'`'});i.dispatchEvent(new Event('input',{bubbles:true}))})()`.replace(
          '`+v+`',
          '"' + v + '"',
        ),
      )
    await type('attachment')
    await w(300)
    await P.has('recherche objet', "document.querySelectorAll('.objects dt').length>4")
    await P.ev("document.querySelector('details').open=true")
    await P.shot('13-recherche')
    await type('VIF')
    await w(300)
    await P.has(
      'recherche VIF',
      "['Private VIF','Public VIF','Transit VIF','Hosted VIF'].every(n=>[...document.querySelectorAll('.objects dt')].some(d=>d.innerText===n))",
    )
    await P.shot('16-vif')
    await type('visibilité')
    await w(300)
    await P.has('recherche chiffre', "document.querySelectorAll('.numbers dt').length>0")
    await type('zzz')
    await w(200)
    await P.has('recherche vide', T + ".includes('Rien trouvé')")
    await type('')
    await w(200)
    await P.ev("[...document.querySelectorAll('.topic')].find(a=>a.innerText.startsWith('Lambda')).click()")
    await P.wait("document.querySelector('.intro')")
    await P.has('comprendre : objets', "document.querySelectorAll('.objects dt').length>=20")
    await P.shot('26-comprendre')
    await P.has(
      'contrôle daté sur l’intro et chaque objet',
      "document.querySelectorAll('.objects .check').length===document.querySelectorAll('.objects dt').length&&/20\\d\\d.*\\d\\/10/.test(document.querySelector('.check').innerText)",
    )
    await P.ev("document.querySelector('.objects details').open=true;document.querySelector('.objects').scrollIntoView()")
    await P.shot('26b-certitude')
    await P.ev("document.querySelector('.objects details').open=false")
    await P.click('Suite : choisir')
    await P.has('choisir : comparatifs', "document.querySelectorAll('details').length===10")
    await P.shot('27-choisir')
    await P.click('Suite : assembler')
    await P.has('assembler : schémas', "document.querySelectorAll('.flow').length===4")
    await P.click('Suite : retenir')
    await P.has('chiffres Lambda', "[...document.querySelectorAll('.numbers dt')].some(d=>d.innerText==='30 minutes')")
    await P.shot('14-faq-service')
    await P.click('Voir les 15 questions')
    await P.wait("location.hash==='#/sujets/lambda'")
    await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, P.s)
    await P.open('/?h=1#/faq/hybride')
    await P.wait("document.querySelectorAll('.family').length===7")
    await P.ev("document.querySelectorAll('.family')[1].scrollIntoView()")
    await P.shot('17-hybride-320')
    await P.has(
      'étapes lisibles à 320 px',
      "[...document.querySelectorAll('.parts button')].every(b=>b.scrollWidth<=b.clientWidth&&b.getBoundingClientRect().right<=320)",
    )
    await P.open('/?h=2#/faq')
    await P.wait("document.querySelector('.tabs')")
    await P.has('onglets lisibles à 320 px', "[...document.querySelectorAll('.tabs a')].every(a=>a.scrollWidth<=a.clientWidth)")
    await P.shot('15-etroit')
  },
  async parcours() {
    const P = await page()
    await P.open('/?u=adv#/')
    await P.wait(T + ".includes('Ton parcours')")
    await P.has('accueil : à revoir', T + ".includes('Organizations et Control Tower')&&" + T + ".includes('1 étape validée sur 32')")
    await P.shot('18-accueil-parcours')
    await P.click('Ton parcours')
    await P.wait("location.hash==='#/parcours'&&document.querySelector('.next-step')")
    await P.has('32 étapes et examen', "document.querySelectorAll('.trail a').length===32")
    await P.has('rythme parcours', T + ".includes('par semaine')")
    await P.has('étape à revoir', "document.querySelector('.next-step').innerText.includes('Étape à revoir')")
    await P.shot('19-parcours')
    await P.click("Lire l'essentiel")
    await P.wait("location.hash==='#/parcours/organizations'&&document.querySelector('.intro')")
    await P.shot('20-etape')
    await P.click('Tu connais déjà')
    await P.answer()
    await P.ev("document.querySelector('.close').click()")
    await w(400)
    await P.has('retour au parcours', "location.hash==='#/parcours'")
    const D = await page(1)
    await D.open('/?u=all#/parcours')
    await D.wait(T + ".includes('Parcours terminé')")
    await D.has('32 validées', T + ".includes('32 étapes validées sur 32')")
    await D.shot('21-termine')
    const N = await page(1)
    await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, N.s)
    await N.open('/?u=new#/parcours')
    await N.wait("document.querySelector('.next-step')")
    await N.has(
      'début : IAM, sans rythme',
      "document.querySelector('.next-step').innerText.includes('IAM')&&!" + T + ".includes('par semaine')",
    )
    await N.shot('22-parcours-320')
  },
  async archi() {
    const P = await page()
    await P.open('/#/faq/lambda')
    await P.click('Assembler')
    await P.wait("document.querySelectorAll('.flow').length===4")
    await P.has('schéma avec étapes', "document.querySelectorAll('.flow ol li').length>=9")
    await P.shot('23-archi')
    await P.open('/?a=1#/faq')
    await P.click('Architectures')
    await P.wait("document.querySelectorAll('.flow').length===98")
    await P.has(
      'ordre du parcours',
      "[...document.querySelectorAll('.chapter h2')].map(h=>h.innerText[0]).join('')==='1234567'&&document.querySelector('.chapter h3').innerText.startsWith('IAM')",
    )
    await P.shot('24-archi-toutes')
    const D = await page(1)
    await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, D.s)
    await D.open('/#/faq')
    await D.wait("document.querySelector('.search input')&&document.querySelector('.topic')")
    await D.ev(
      "(()=>{const i=document.querySelector('.search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'fan-out');i.value;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'miniatures');i.dispatchEvent(new Event('input',{bubbles:true}))})()",
    )
    await w(300)
    await D.lent('recherche architecture', "document.querySelectorAll('.flow').length>=1")
    await D.shot('25-archi-320')
  },
  async examen() {
    const P = await page()
    await P.open('/#/examen')
    await P.wait(T + ".includes('Format court')")
    await P.shot('9-examen')
    await P.click('Format court')
    await P.wait("document.querySelector('dialog[open]')")
    await P.has('rien lancé avant confirmation', "location.hash==='#/examen'")
    await P.click('Lancer le chronomètre')
    await P.wait("document.querySelector('.clock')")
    await P.has('25 questions', T + ".includes('sur 25')")
    await P.has('1 heure', "/^(1:00:00|0:59:)/.test(document.querySelector('.clock').innerText)")
    await P.ev("document.querySelector('.option input').click()")
    await w(900)
    await P.ev("document.querySelector('.counter').click()")
    await w(200)
    await P.click("Rendre l'examen")
    await P.has('confirmation', T + ".includes('questions sans réponse')")
    await P.shot('10-rendre')
    await P.click("Rendre l'examen")
    await P.wait(T + ".includes('Et maintenant')")
    await P.shot('11-resultat')
    const n = (await (await fetch(U + '/posts')).json()).filter((x) => x.endsWith('answers')).length
    await P.click('Refaire')
    await P.answer()
    await P.has('entraînement libre', T + ".includes('Relis la correction')||" + T + ".includes('Exact.')")
    await P.ev("document.querySelector('.close').click()")
    await w(400)
    await P.has('retour au résultat', "location.hash.startsWith('#/examen/')")
    await P.wait(T + ".includes('Et maintenant')")
  },
}
Object.assign(run, {
  async cartes() {
    const P = await page()
    await P.open('/?u=newc#/')
    await P.wait(T + ".includes('Bienvenue')")
    await P.has(
      'nouveau : lire IAM',
      "document.querySelector('.today').innerText.includes('IAM')&&document.querySelector('.today').innerText.includes(\"Lire l'essentiel\")",
    )
    await P.ev("location.hash='#/parcours'")
    await P.wait("document.querySelector('.stages')")
    await P.shot('30-etape-trois-temps')
    await P.click("Lire l'essentiel")
    await P.wait("document.querySelector('.intro')")
    for (const t of ['Suite : choisir', 'Suite : assembler', 'Suite : retenir']) await P.click(t)
    await P.click("J'ai lu, mémoriser")
    await P.wait("document.querySelector('.card')")
    await P.has('réponse cachée', "!document.querySelector('.card-back')")
    await P.shot('31-carte')
    for (let i = 0; i < 10; i++) {
      await P.click('Voir la réponse')
      if (!i) await P.shot('32-carte-tournee')
      if (await P.ev("!!document.querySelector('.card-back.number')")) await P.shot('33-chiffre')
      await P.click(i < 8 ? 'Je savais' : 'À revoir')
    }
    await P.wait(T + ".includes('8 cartes sues sur 10')")
    await P.has('ratées à relire', "document.querySelectorAll('.objects dt').length===2")
    await P.wait("document.querySelector('.next-up .primary')")
    await P.has('suite : mémoriser', "document.querySelector('.next-up .primary').innerText.includes('Mémoriser')")
    await P.shot('34-bilan-cartes')
    await P.click('Mémoriser')
    await P.wait("document.querySelector('.card')")
    await P.has('nouvelle série', T + ".includes('1 sur 10')")
    for (let i = 0; i < 10; i++) {
      await P.click('Voir la réponse')
      await P.click('Je savais')
    }
    await P.wait("document.querySelector('.next-up .primary')")
    await P.has("suite : s'entraîner", "document.querySelector('.next-up .primary').innerText.includes(\"S'entraîner\")")
    await P.click("S'entraîner")
    for (let i = 0; i < 10; i++) {
      await P.answer()
      await P.click(i < 9 ? 'Question suivante' : 'Voir le bilan')
    }
    await P.wait("document.querySelector('.next-up .primary')")
    await P.has('un bouton principal au bilan', "document.querySelectorAll('main .primary').length===1")
    await P.shot('35-bilan-questions')
    await P.click("C'est tout pour aujourd'hui")
    await P.wait("location.hash==='#/'")
    await P.open('/?u=newd#/cartes/jour')
    await P.wait(T + ".includes('Rien à revoir')")
    await P.has('sortie proposée', "!!document.querySelector('.next-up .link')")
    await P.open('/?v=1#/session/revision')
    await P.answer()
    await P.has('trois révisions', "document.querySelectorAll('.dots i').length===3")
  },
  async admin() {
    const P = await page()
    await P.open('/?u=adm#/profil')
    await P.click('Administration')
    await P.wait("document.querySelectorAll('.account').length===3")
    await P.has('pas de bouton sur son compte', "!document.querySelector('.account').querySelector('button')")
    await P.has('signalement avec énoncé', "document.querySelector('.report').innerText.includes('La réponse B')")
    await P.shot('36-admin')
    await P.click('Suspendre')
    await P.wait(T + ".includes('Suspendu')")
    await P.click('Rétablir')
    await P.wait("!document.querySelector('.account .missed')")
    await P.click('Supprimer')
    await P.wait("document.querySelector('dialog[open]')")
    await P.has('focus sur Annuler', "document.activeElement.innerText==='Annuler'")
    await P.shot('37-admin-supprimer')
    await P.click('Annuler')
    await w(200)
    await P.has('annuler garde le compte', "document.querySelectorAll('.account').length===3")
    await P.click('Supprimer')
    await P.click('Supprimer le compte')
    await P.wait("document.querySelectorAll('.account').length===2")
    await P.click('Marquer comme traité')
    await P.wait(T + ".includes('Aucun signalement')")
    await P.ev(
      "(()=>{const i=document.querySelector('.search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'sam');i.dispatchEvent(new Event('input',{bubbles:true}))})()",
    )
    await P.wait("document.querySelectorAll('.account').length===1")
    const N = await page(1)
    await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, N.s)
    await N.open('/?u=bob#/admin')
    await N.wait(T + ".includes('Tes données')")
    await N.has('console invisible aux autres', '!' + T + ".includes('Administration')")
    const r = await N.ev("fetch('/api/admin/users',{headers:{authorization:'Bearer bob','x-today':'2026-12-25'}}).then(r=>r.status)")
    checks.push(['API refusée aux autres : 403', r === 403])
    await N.click('Supprimer mon compte')
    await N.wait("document.querySelector('dialog[open]')")
    await N.shot('38-suppression-320')
    const X = await page()
    await X.open('/?u=susp#/')
    await X.wait(T + ".includes('Accès suspendu')")
    await X.has('suspendu : pas de navigation', "!document.querySelector('.tabs')")
    await X.shot('39-suspendu')
  },
})
run.rond = async () => {
  const V = (n) =>
    `const f=fetch;window.fetch=async(...a)=>{const r=await f(...a);const u=String(a[0].url??a[0]);if(!/dashboard/.test(u))return r;const j=await r.json();j.week=[10,12,4,0,10,3,${n}];j.exam_date='2027-02-06';j.streak=6;j.plan.done=19;j.domains.forEach((d,i)=>{d.mastery=[86,64,41,18,7,55][i];d.seen=20});return new Response(JSON.stringify(j),{status:r.status,headers:r.headers})}`
  for (const [n, d, pc, l] of [
    [0, 0, 0, 'fr'],
    [6, 1, 1, 'fr'],
    [4, 0, 0, 'en'],
    [14, 0, 1, 'en'],
    [10, 1, 0, 'fr'],
  ]) {
    const P = await page(d, l)
    await q('Page.addScriptToEvaluateOnNewDocument', { source: V(n) }, P.s)
    if (pc) await q('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, P.s)
    await P.open('/?u=v1#/')
    await P.wait(`document.querySelector('.degree')?.innerText.startsWith('${n}')`)
    await w(1100)
    await P.has(
      'cercle ' + n,
      `(()=>{const c=document.querySelector('.maru g circle').getAttribute('stroke-dasharray').split(' ')[0];return Math.abs(c-Math.min(100,${n}*10))<1})()`,
    )
    await P.has(
      'chiffre centré ' + n,
      "(()=>{const a=document.querySelector('.maru').getBoundingClientRect(),b=document.querySelector('.degree').getBoundingClientRect();return Math.abs((a.left+a.right-b.left-b.right)/2)<3&&b.left>a.left+20})()",
    )
    await P.has('trait net ' + n, "!document.querySelector('.maru filter')")
    await P.shot('rond-' + n + (pc ? '-pc' : '') + (d ? '-nuit' : ''))
  }
  const P = await page(0)
  await P.open('/?u=out#/')
  await P.wait("document.querySelector('.auth .maru')")
  await w(1200)
  await P.shot('rond-entree')
  const B = await page(1)
  await B.open('/?u=bob#/apropos')
  await B.wait("document.querySelectorAll('.reading .ring').length===5")
  await B.has('plus de ciel', '!/\\bciel|soleil|nuage|éclaircie/i.test(document.body.innerText)')
  await B.ev("document.querySelector('.reading').scrollIntoView({block:'center'})")
  await B.shot('rond-apropos')
}
run.guide = async () => {
  for (const [d, l, w0, id, n, name] of [
    [0, 'fr', 390, 'detection', 6, 'Macie'],
    [1, 'en', 320, 'stockage', 6, 'DataSync'],
    [0, 'fr', 1280, 'analytique', 8, 'Athena'],
    [1, 'fr', 390, 'gcp-flux', 4, 'Workflows'],
    [0, 'fr', 320, 'reprise', 5, 'Resilience Hub'],
  ]) {
    const P = await page(d, l)
    await q(
      'Emulation.setDeviceMetricsOverride',
      { width: w0, height: w0 > 900 ? 800 : w0 === 320 ? 640 : 844, deviceScaleFactor: 1, mobile: w0 < 900 },
      P.s,
    )
    const k = id + '-' + w0
    await P.open('/?u=admG#/faq/' + id)
    await P.wait("document.querySelectorAll('.services li').length===" + n)
    await P.has('guide ' + k + ' largeur', 'document.documentElement.scrollWidth<=innerWidth')
    if (l === 'en') await noFr(P, 'guide')
    await P.has(
      'guide ' + k + ' couleurs',
      "(()=>{const c=e=>getComputedStyle(e).color,l=[...document.querySelectorAll('.services li')];return new Set(l.map(e=>c(e.querySelector('strong')))).size===Math.min(6,l.length)&&l.every(e=>{const s=e.querySelector('strong'),t=[...document.querySelectorAll('.service')].find(x=>x.dataset.name===s.innerText);return t&&c(t.querySelector('h2'))===c(s)})&&new Set([...document.querySelectorAll('.parts .icon')].map(c)).size===4})()",
    )
    await P.shot('guide-' + k)
    await P.click('Choisir'.replace('Choisir', l === 'en' ? 'Choose' : 'Choisir'))
    await w(300)
    await P.ev(`[...document.querySelectorAll('.services button')].find(b=>b.querySelector('strong').innerText==='${name}').click()`)
    await w(600)
    await P.has(
      'guide ' + k + ' mène à la famille',
      "(e=>e.classList.contains('service')&&e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().top<innerHeight/2&&e.getBoundingClientRect().top>=document.querySelector('.stick').getBoundingClientRect().bottom-4)(document.activeElement)",
    )
    await P.shot('guide-bas-' + k)
  }
  const G = await page()
  await G.open('/?u=bob#/faq/detection')
  await G.wait("document.querySelector('.service')")
  await G.has(
    'Macie seul dans son chapitre',
    "[...document.querySelector('.service[data-name=Macie]').querySelectorAll('dt')].map(e=>e.innerText.trim()).join()==='Job Macie,Automated sensitive data discovery,Custom data identifier'",
  )
  await G.click('Retenir')
  await G.wait("document.querySelector('.numbers')")
  await G.has(
    'chiffres par service',
    "[...document.querySelectorAll('.family h3')].map(e=>e.innerText).join()==='GuardDuty,Macie,Security Hub,Detective'&&document.querySelectorAll('.numbers dt').length===6",
  )
  await G.has('chiffres : couleur du service', "[...document.querySelectorAll('.family[data-tone]')].every(f=>getComputedStyle(f.querySelector('dt')).color===getComputedStyle([...document.querySelectorAll('.services strong')].find(s=>s.innerText===f.querySelector('h3').innerText)).color)")
  await G.ev("document.querySelector('.numbers').scrollIntoView({block:'center'})")
  await G.shot('guide-chiffres')
  const N = await page(1, 'en')
  await small(N)
  await N.open('/?u=bob#/faq/messagerie')
  await N.click('Remember')
  await N.wait("document.querySelector('.numbers')")
  await N.has('chiffres 320', 'document.documentElement.scrollWidth<=innerWidth')
  await noFr(N, 'chiffres')
  await N.ev("document.querySelectorAll('.numbers')[1].scrollIntoView({block:'center'})")
  await N.shot('guide-chiffres-nuit')
  const W = await page()
  await q('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, W.s)
  await W.open('/?u=bob#/faq/reprise')
  await W.click('Retenir')
  await W.wait("document.querySelector('.numbers')")
  await W.ev("document.querySelector('.numbers').scrollIntoView({block:'center'})")
  await W.shot('guide-chiffres-pc')
  const O = await page()
  await O.open('/?u=bob#/faq/s3')
  await O.wait("document.querySelector('.objects')")
  await O.has('un seul service : pas de guide', "!document.querySelector('.services')")
}
run.jour = async () => {
  const right = "document.querySelector('.days .now .ring')"
  for (const [d, l, w0] of [
    [0, 'fr', 390],
    [1, 'fr', 390],
    [1, 'en', 320],
    [0, 'fr', 1280],
  ]) {
    const P = await page(d, l)
    await q(
      'Emulation.setDeviceMetricsOverride',
      { width: w0, height: w0 > 900 ? 800 : w0 === 320 ? 640 : 844, deviceScaleFactor: 1, mobile: w0 < 900 },
      P.s,
    )
    const k = w0 + (d ? '-nuit' : ''),
      u = 'jour' + k
    await P.open('/?u=' + u + '#/')
    await P.wait("document.querySelectorAll('.days li').length===7")
    await w(1000)
    await P.has('jour ' + k + ' : zéro', "document.querySelector('.degree').innerText.startsWith('0')")
    await P.shot('jour-0-' + k)
    await P.ev("location.hash='#/session'")
    await P.wait("document.querySelector('.option')")
    for (let i = 0; i < 10; i++) {
      await P.ev(
        `(()=>{const n=+(document.querySelector('legend').textContent.match(/\\d/)||[1])[0];[...document.querySelectorAll('.option input')].slice(0,n).forEach(x=>x.click())})()`,
      )
      await w(60)
      await P.ev("document.querySelector('.dock .primary').click()")
      await w(120)
      await P.ev("document.querySelector('.dock .primary').click()")
      await w(120)
    }
    await P.wait("document.querySelector('.day')")
    await P.shot('jour-1-' + k)
    await w(1200)
    await P.has('jour ' + k + ' : fermé', right + ".classList.contains('full')")
    await P.has(
      'jour ' + k + ' : suite visible',
      "(r=>r.bottom<=innerHeight&&r.top>0)(document.querySelector('.next-up .primary').getBoundingClientRect())",
    )
    await P.has('jour ' + k + ' : largeur', 'document.documentElement.scrollWidth<=innerWidth')
    if (l === 'en') await noFr(P, 'jour')
    await P.shot('jour-1-' + k)
    await P.ev("location.hash='#/'")
    await P.wait("document.querySelector('.degree')?.innerText.startsWith('10')")
    await w(1200)
    await P.shot('jour-2-' + k)
  }
}
run.notes = async () => {
  const R = "document.querySelectorAll('.scores .tile > li')",
    N = "[...document.querySelectorAll('.scores summary b')].map(b=>parseFloat(b.innerText.replace(',','.')))"
  const P = await page()
  await P.open('/?u=adm#/admin')
  await P.wait(R + '.length===5')
  await P.has("la moins sûre d'abord", `(n=>n.every((x,i)=>!i||x>=n[i-1]))(${N})`)
  await P.ev("document.querySelector('.scores').scrollIntoView()")
  await P.shot('60-notes')
  await P.ev("document.querySelector('.scores summary').click()")
  await w(200)
  await P.has('textes faibles listés', "document.querySelectorAll('.scores details[open] ul li').length>0")
  await P.has(
    'notes listées sous 8',
    "[...document.querySelectorAll('.scores details[open] .check')].every(c=>+c.innerText.match(/(\\d+)\\/10/)[1]<8)",
  )
  await P.shot('61-notes-ouvertes')
  await P.click('Montrer les')
  await P.has('toutes les FAQ', R + '.length===32')
  await P.has('ordre gardé', `(n=>n.every((x,i)=>!i||x>=n[i-1]))(${N})`)
  await P.ev("document.querySelector('.scores details[open] a').click()")
  await P.wait("location.hash.startsWith('#/faq/')")
  const A = await page(1, 'en')
  await q('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, A.s)
  await A.open('/?u=adm#/admin')
  await A.wait(R + '.length===5')
  await A.ev("document.querySelector('.scores summary').click();document.querySelector('.scores').scrollIntoView()")
  await A.shot('62-notes-pc-en')
  const B = await page()
  await B.open('/?u=bob#/admin')
  await B.wait(T + ".includes('Tes données')")
  await B.has('notes invisibles aux autres', "!document.querySelector('.scores')")
}
run.details = async () => {
  const P = await page()
  await P.open('/?u=adm#/faq/analytique')
  await P.wait("document.querySelectorAll('.objects .want').length>=20")
  await P.shot('40-demandes')
  await P.ev("document.querySelectorAll('.objects .want')[1].click()")
  await P.wait("document.querySelectorAll('.want:has(:checked)').length===1")
  await P.click('Choisir')
  await P.wait("document.querySelector('details .want')")
  await P.ev("document.querySelector('details').open=true")
  await P.ev("document.querySelector('details[open] .want').click()")
  await P.wait("document.querySelector('details[open] .want:has(:checked)')")
  await P.has('libellé de la demande', "document.querySelector('details[open] .want').innerText.trim()==='Manque de détails'")
  await P.shot('41-comparatif')
  await P.click('Retenir')
  await P.wait("document.querySelector('.numbers .want')")
  await P.ev("document.querySelector('.numbers .want').click()")
  await P.wait("document.querySelectorAll('.numbers .want:has(:checked)').length===1")
  await P.shot('42-chiffres')
  await P.ev("location.hash='#/admin'")
  await P.wait("document.querySelectorAll('.wanted').length===3")
  await P.shot('43-console')
  await P.ev("document.querySelector('.wanted .want').click()")
  await P.wait("document.querySelectorAll('.wanted').length===2")
  await P.has('demande retirée', 'true')
  const N = await page(1)
  await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, N.s)
  await N.open('/?u=bob#/faq/vpc')
  await N.wait("document.querySelector('.objects dt')")
  await w(600)
  await N.has('aucune demande pour les autres', "!document.querySelector('.want')")
  const r = await N.ev(
    "fetch('/api/admin/details',{method:'POST',headers:{authorization:'Bearer bob','content-type':'application/json','x-today':'2026-12-25'},body:JSON.stringify({topic:'vpc',label:'VPC'})}).then(r=>r.status)",
  )
  checks.push(['demande refusée aux autres', r === 403])
  const A = await page(1)
  await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 844, deviceScaleFactor: 1, mobile: true }, A.s)
  await A.open('/?u=adm#/faq/vpc')
  await A.wait("document.querySelector('.want')")
  await A.click('Assembler')
  await A.shot('44-archi-320')
}
const FR = '/[àâçêëîïôùûœ«»]|\\b(les|une|des|pour|avec|sans|dans|sur|est)\\b/i'
const noFr = (P, n) =>
  P.ev(
    `(()=>{const t=document.body.innerText.replace(/Manabi|Français/g,'');const m=t.match(${FR});return m?t.slice(Math.max(0,m.index-40),m.index+40):''})()`,
  ).then((r) => checks.push([n + ' en anglais' + (r ? ' : ' + r : ''), !r]))
const small = (P) => q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, P.s)
run.langue = async () => {
  const P = await page(0, 'fr')
  await P.open('/?u=lang#/sujets/lambda')
  await P.wait("document.querySelector('.list a.topic')")
  await P.ev("location.hash='#/session'")
  for (let i = 0; i < 2; i++) {
    await P.answer()
    await P.click('Question suivante')
  }
  const id = await P.ev("JSON.parse(localStorage['eclaircie.session']).questions[2].id")
  await P.ev("location.hash='#/profil'")
  await P.click('English')
  await P.wait(T + ".includes('Your data')")
  await P.has('html en', "document.documentElement.lang==='en'")
  await noFr(P, 'profil')
  await P.shot('50-profil-en')
  await P.ev("location.hash='#/'")
  await P.wait(T + ".includes('Resume')")
  await noFr(P, 'accueil')
  await P.shot('51-accueil-en')
  await P.click('Resume')
  await P.wait(T + ".includes('3 of 10')")
  await P.has('reprise dans l’autre langue', "document.querySelectorAll('.dots .right,.dots .wrong').length===2")
  const n = await P.ev("[...document.querySelectorAll('.option input')][0].name")
  checks.push(['même question après changement', n === id])
  await P.ev(
    "(()=>{const n=+(document.querySelector('legend').textContent.match(/\\d/)||[1])[0];[...document.querySelectorAll('.option input')].slice(0,n).forEach(i=>i.click())})()",
  )
  await P.click('Check')
  await P.wait("document.querySelector('.takeaway')")
  await noFr(P, 'correction')
  await P.shot('52-correction-en')
  await P.ev("location.hash='#/profil'")
  await P.click('Français')
  await P.wait(T + ".includes('Tes données')")
}
run.anglais = async () => {
  const P = await page(1, 'en')
  await P.open('/?u=enadv#/')
  await P.wait("document.querySelector('.today')")
  await P.open('/?e=1#/parcours')
  await P.wait("document.querySelector('.trail')")
  await noFr(P, 'parcours')
  await P.shot('53-parcours-en')
  for (const id of ['analytique', 'vpc', 'transit-gateway', 'lambda']) {
    await P.ev(`location.hash='#/faq/${id}'`)
    await P.wait("document.querySelector('.intro')&&document.querySelectorAll('.parts button').length")
    for (let k = 0; k < 4; k++) {
      await P.ev(`document.querySelectorAll('.parts button')[${k}].click()`)
      await w(150)
      await P.ev("document.querySelectorAll('details').forEach(d=>d.open=true)")
      await noFr(P, 'faq ' + id + ' ' + k)
      if (id === 'vpc') await P.shot('5' + (4 + k) + '-faq-en')
    }
    await P.ev("location.hash='#/faq'")
    await P.wait("document.querySelectorAll('.topic').length===32")
  }
  await noFr(P, 'liste faq')
  await P.ev("location.hash='#/faq/architectures'")
  await P.wait("document.querySelectorAll('.flow').length===98")
  await P.ev("document.querySelectorAll('details').forEach(d=>d.open=true)")
  await noFr(P, 'architectures')
  await P.ev("location.hash='#/sujets/iam'")
  await P.wait("document.querySelector('.filters')")
  await noFr(P, 'sujet')
  await P.ev("location.hash='#/domaines'")
  await P.wait("document.querySelector('.domain')")
  await noFr(P, 'domaines')
  await P.ev("location.hash='#/cartes/iam'")
  await P.click('Show the answer')
  await noFr(P, 'carte')
  await P.shot('58-carte-en')
  for (let i = 0; i < 9; i++) {
    await P.click('Review again')
    await P.click('Show the answer')
  }
  await P.click('I knew it')
  await P.wait("document.querySelector('.next-up .primary')")
  await noFr(P, 'bilan cartes')
  const r = await P.ev(
    "fetch('/api/session?domain=9',{headers:{authorization:'Bearer x','x-lang':'en','x-today':'2026-12-25'}}).then(async r=>r.status+(await r.json()).error)",
  )
  checks.push(['erreur en anglais', r === '400Unknown domain.'])
  const E = await page(0, 'en')
  await small(E)
  await E.open('/#/examen')
  await E.click('Short format')
  await E.wait("document.querySelector('dialog[open]')")
  await noFr(E, 'examen')
  await E.click('Start the timer')
  await E.wait("document.querySelector('.clock')")
  await E.ev("document.querySelector('.option input').click()")
  await w(900)
  await E.ev("document.querySelector('.counter').click()")
  await w(200)
  await E.click('Submit the exam')
  await noFr(E, 'rendre')
  await E.shot('59-rendre-en')
  await E.click('Submit the exam')
  await E.wait(T + ".includes('What now')")
  await noFr(E, 'résultat')
  await E.shot('60-resultat-en')
  const A = await page(0, 'en')
  await small(A)
  await A.open('/?u=adm#/faq/transit-gateway')
  await A.wait("document.querySelectorAll('.objects .want').length>=20")
  await A.ev("[...document.querySelectorAll('.objects .want')][8].click()")
  await A.wait("document.querySelectorAll('.want:has(:checked)').length===1")
  await A.has(
    'parties lisibles à 320 px',
    "[...document.querySelectorAll('.parts button')].every(b=>b.scrollWidth<=b.clientWidth&&b.getBoundingClientRect().right<=320)",
  )
  await A.shot('61-parties-en-320')
  await A.click('Choose')
  await A.wait("document.querySelector('details .want')")
  await A.ev("document.querySelector('details').open=true")
  await A.ev("document.querySelector('details[open] .want').click()")
  await A.wait("document.querySelector('details[open] .want:has(:checked)')")
  await A.has('libellés en anglais', "document.querySelector('details[open] .marks').innerText.split('\\n').map(x=>x.trim()).filter(Boolean).join('|')==='I already know|Needs more detail'")
  await A.ev("location.hash='#/admin'")
  await A.wait("document.querySelectorAll('.wanted').length>=2")
  await A.has('demande enregistrée en anglais', "[...document.querySelectorAll('.wanted a')].some(a=>/\\?$/.test(a.innerText))")
  await A.shot('62-console-en')
  await A.has('onglets à 320', "[...document.querySelectorAll('.tabs a')].every(a=>a.scrollWidth<=a.clientWidth)")
}
run.sources = async () => {
  const P = await page()
  await small(P)
  await P.open('/?u=bob#/faq/stockage')
  await P.wait("document.querySelector('.sources a')")
  await P.has(
    'liens FAQ AWS',
    "document.querySelectorAll('.sources a').length===7&&[...document.querySelectorAll('.sources a')].slice(0,6).every(a=>/aws.amazon.com.*faqs?\\/$/.test(a.href)&&a.target==='_blank')&&document.documentElement.scrollWidth<=innerWidth",
  )
}
run.plus = async () => {
  const P = await page()
  await P.open('/?u=bob#/faq/iam')
  await P.wait("document.querySelector('.more')")
  await P.has('chaque objet iam a sa fiche', "document.querySelectorAll('.more').length===document.querySelectorAll('.objects dt').length")
  await P.ev("(()=>{const d=document.querySelector('.more');d.open=true;d.scrollIntoView({block:'center'})})()")
  await P.has(
    'fiche ouverte',
    "document.querySelector('.more p').innerText.length>150&&document.querySelector('.more a').href.startsWith('https://docs.aws')",
  )
  await P.shot('63-plus')
}
if (process.argv[3] === 'reserve')
  run.reserve = async () => {
    const P = await page()
    await P.open('/?u=res#/examen')
    await P.wait(T + ".includes('Examen')&&document.querySelector('.hint')")
    await P.has('annonce 75 nouvelles', T + ".includes('Les 75 questions')")
    await P.shot('70-examen')
    await P.ev(
      'window.f0=window.fetch;window.last=null;window.fetch=async(...a)=>{const r=await window.f0(...a);if(/exams/.test(a[0]))r.clone().json().then(j=>{if(j&&j.questions)window.last=j});return r}',
    )
    await P.click('complet')
    await P.wait("document.querySelector('dialog[open]')")
    await P.has('pas de mention du court', "!document.querySelector('dialog').innerText.includes(\"questions de l'entraînement\")")
    await P.click('Lancer le chronomètre')
    await P.wait("document.querySelector('.clock')&&window.last")
    await P.has('75 questions réservées', 'last.questions.length===75&&last.questions.every(q=>/^e\\d-/.test(q.id))')
    await P.shot('71-question')
    await P.ev("document.querySelector('.option input').click()")
    await w(900)
    await P.ev("document.querySelector('.counter').click()")
    await w(200)
    await P.click("Rendre l'examen")
    await w(200)
    await P.click("Rendre l'examen")
    await P.wait(T + ".includes('Et maintenant')")
    await P.has('corrections liées aux sujets', 'last.questions.every(q=>q.topics.length>0&&q.takeaway&&q.clues.length)')
    await P.ev('window.first=last.questions.map(q=>q.id);1')
    await P.ev("document.querySelector('details summary')?.click()")
    await P.shot('72-correction')
    await P.ev("location.hash='#/examen'")
    await P.wait(T + ".includes('Tes résultats')&&document.querySelector('.hint')")
    await P.shot('73-apres')
    checks.push(['annonce après : ' + (await P.ev("document.querySelector('.hint').innerText")), true])
    await P.click('Format court')
    await P.wait("document.querySelector('dialog[open]')")
    await P.has('mention du court', "document.querySelector('dialog').innerText.includes(\"questions de l'entraînement\")")
    await P.shot('74-court')
    await P.ev("document.querySelector('dialog').close()")
    await P.click('complet')
    await P.click('Lancer le chronomètre')
    await P.wait("document.querySelector('.clock')")
    await P.has('second examen sans répétition', 'last.questions.length===75&&!last.questions.some(q=>first.includes(q.id))')
    const E = await page(1, 'en')
    await E.open('/?u=res#/examen')
    await w(1500)
    await E.shot('75-en')
    console.log(checks.map((c) => c[0]).filter((c) => c.startsWith('annonce après')))
  }
run.clavier = async () => {
  const P = await page()
  await q('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, P.s)
  const key = async (k, code, vk, mod = 0) => {
    const b = { key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }
    await q('Input.dispatchKeyEvent', { type: 'keyDown', text: mod ? undefined : k === 'Enter' ? '\r' : k, ...b }, P.s)
    await q('Input.dispatchKeyEvent', { type: 'keyUp', ...b }, P.s)
    await w(200)
  }
  const on =
    "[...document.querySelectorAll('.option')].map(o=>o.querySelector('input').checked?o.querySelector('.letter').innerText:'').join('')"
  await P.open('/?u=clav#/session/question/d2-48/transit-gateway')
  await P.wait("document.querySelector('.option input')")
  await P.has('lettres A à D', "[...document.querySelectorAll('.letter')].map(l=>l.innerText).join('')==='ABCD'")
  await P.has('aide clavier visible', "document.querySelector('.keys').offsetParent!==null")
  await key('Enter', 'Enter', 13)
  await P.has('Entrée sans choix ne fait rien', "!document.querySelector('.takeaway')")
  await key('b', 'KeyB', 66)
  await P.has('b choisit B', on + "==='B'")
  await key('3', 'Digit3', 51)
  await P.has('3 choisit C', on + "==='C'")
  await key('a', 'KeyA', 65, 4)
  await P.has('cmd+a ignoré', on + "==='C'")
  await key('z', 'KeyZ', 90)
  await P.has('z ignoré', on + "==='C'")
  await key('Enter', 'Enter', 13)
  await P.has(
    'Entrée valide',
    "document.querySelector('.takeaway')&&!document.querySelector('legend')&&document.querySelector('.verdict .icon')",
  )
  const h = await P.ev('location.hash')
  await P.ev("[...document.querySelectorAll('.links button')].at(-1).click()")
  await w(200)
  if (await P.ev("!!document.querySelector('.links textarea')")) {
    await P.ev("document.querySelector('.links textarea').focus()")
    await key('a', 'KeyA', 65)
    await key('Enter', 'Enter', 13)
    checks.push([
      'saisie d’un signalement non détournée',
      h === (await P.ev('location.hash')) && (await P.ev("document.querySelector('.links textarea').value")).startsWith('a'),
    ])
  } else checks.push(['formulaire de signalement trouvé', false])
  await P.shot('80-clavier')
  await P.ev('document.activeElement.blur()')
  await key('Enter', 'Enter', 13)
  await w(300)
  checks.push(['Entrée passe à la suite', h !== (await P.ev('location.hash'))])
  await P.open('/?z=1#/examen')
  await P.click('Format court')
  await P.click('Lancer le chronomètre')
  await P.wait("document.querySelector('.clock')&&document.querySelector('.option')")
  const n = await P.ev("document.querySelector('.counter').innerText")
  await key('a', 'KeyA', 65)
  await P.has('examen : a choisit A', on + "==='A'")
  await key('Enter', 'Enter', 13)
  checks.push(['examen : Entrée avance', n !== (await P.ev("document.querySelector('.counter').innerText"))])
  await P.has('examen : rien de coché sur la suivante', on + "===''")
  for (let i = 0; i < 30; i++) (await P.ev("dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))"), await w(30))
  await P.has('examen : Entrée ne rend jamais', "document.querySelector('.clock')&&!document.querySelector('dialog[open]')")
  await P.has('examen : dernière question', "document.querySelector('.counter').innerText.includes('25')")
  for (const h of [
    '',
    'sujets',
    'sujets/lambda',
    'domaines',
    'faq',
    'faq/architectures',
    'faq/lambda',
    'parcours',
    'parcours/lambda',
    'profil',
  ]) {
    await P.ev(`location.hash='#/${h}'`)
    await w(700)
    checks.push([
      `bureau ${h || 'accueil'} : barre et largeur`,
      await P.ev(
        "(()=>{const r=e=>e.getBoundingClientRect(),n=document.querySelector('.tabs'),b=r(n),k=[...n.children].map(r),h=[...document.querySelectorAll('main h1,main :not(.compact)>.back')].map(r);return document.documentElement.scrollWidth<=innerWidth&&b.top<20&&b.bottom<90&&k.every((x,i)=>x.left>=b.left&&x.right<=b.right&&(!i||x.left>=k[i-1].right-1))&&h.every(x=>x.top>=b.bottom)&&[...n.querySelectorAll('a')].every(a=>a.scrollWidth<=a.clientWidth&&a.offsetHeight>=44)})()",
      ),
    ])
  }
}
run.entree = async () => {
  for (const [d, l, w0] of [
    [0, 'fr', 390],
    [1, 'en', 320],
    [0, 'fr', 1280],
  ])
    for (const u of ['out', 'bob', 'neuf' + w0]) {
      const P = await page(d, l)
      await q(
        'Emulation.setDeviceMetricsOverride',
        { width: w0, height: w0 === 1280 ? 800 : 844, deviceScaleFactor: 1, mobile: w0 < 900 },
        P.s,
      )
      await P.open('/?u=' + u + '#/')
      await P.wait("document.querySelector('.maru')")
      await w(1200)
      if (l === 'en') await noFr(P, 'entrée ' + u)
      if (u === 'out') {
        await P.wait("document.querySelector('.auth .inside').innerText.includes('858')")
        await P.has('pas de question ' + w0, "!document.querySelector('.auth .question')&&document.querySelectorAll('.google').length===1")
        await P.has('lien GitHub ' + w0, '!!document.querySelector(\'.auth footer a[href="https://github.com/elkouhen/manabi-certs"]\')')
        await P.has('nom japonais ' + w0, "document.querySelector('.auth .maru').innerText.trim()==='学び'")
        if (w0 === 1280) await P.has('tout tient sans défiler', 'document.documentElement.scrollHeight<=innerHeight')
        await P.has('connexion visible ' + w0, "document.querySelector('.google').getBoundingClientRect().bottom<=innerHeight")
      }
      await P.shot('entree-' + (u === 'out' || u === 'bob' ? u : 'neuf') + '-' + w0)
    }
}
run.pied = async () => {
  for (const [d, l, w0] of [
    [0, 'fr', 390],
    [1, 'en', 320],
    [0, 'fr', 1280],
  ]) {
    const P = await page(d, l)
    await q('Emulation.setDeviceMetricsOverride', { width: w0, height: 640, deviceScaleFactor: 1, mobile: w0 < 900 }, P.s)
    await P.open('/?u=out#/')
    await P.wait("document.querySelector('.auth .inside')")
    await w(500)
    await P.ev('scrollTo(0,99999)')
    await w(400)
    await P.has(
      'pied ' + w0,
      "document.documentElement.scrollWidth<=innerWidth&&(a=>(b=>a.left>=b.right||a.top>=b.bottom)(document.querySelector('.auth-col .tile').getBoundingClientRect()))(document.querySelector('.auth footer').getBoundingClientRect())",
    )
    await P.shot('pied-' + w0)
  }
}
run.apropos = async () => {
  for (const [d, l, w0] of [
    [0, 'fr', 390],
    [1, 'en', 320],
    [0, 'fr', 1280],
  ]) {
    const N = await page(d, l)
    await q('Emulation.setDeviceMetricsOverride', { width: w0, height: 844, deviceScaleFactor: 1, mobile: w0 < 900 }, N.s)
    await N.open('/?u=bob#/')
    await N.wait("document.querySelector('.home > .about')")
    await N.ev("document.querySelector('.home > .about').scrollIntoView({block:'end'})")
    await w(300)
    await N.ev('scrollTo(0,9e5)')
    await N.has(
      'domaines lisibles ' + w0,
      "[...document.querySelectorAll('.outlook')].every(o=>{const [a,b]=[...o.querySelectorAll(':scope > span:not(.ring)')].map(s=>{const r=document.createRange();r.selectNodeContents(s);return r.getBoundingClientRect()});return a.right<=b.left||a.bottom<=b.top+1})",
    )
    await N.shot('nom-accueil-' + w0)
    await N.ev("document.querySelector('.home > .about').click()")
    await N.wait("document.querySelector('.naming')")
    await w(1200)
    await N.has(
      'nom ' + w0,
      "document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.naming').innerText.includes('学び')",
    )
    await N.shot('nom-' + w0)
  }
  const O = await page()
  await small(O)
  await O.open('/?u=out')
  await O.click("À propos de l'application")
  await O.wait("document.querySelector('.method')")
  await O.has(
    'à propos sans compte',
    "!document.querySelector('.tabs')&&document.querySelectorAll('.method li').length===4&&document.querySelectorAll('.reading').length===5",
  )
  await O.has('contact en texte', "document.querySelector('.contact').innerText.includes('@')&&!document.querySelector('a[href^=mailto]')")
  await O.shot('90-apropos-out')
  await O.click('Se connecter')
  await O.wait("document.querySelector('.google')")
  const P = await page(1)
  await P.open('/?u=bob#/profil')
  await P.click('À propos de Manabi')
  await P.wait("document.querySelector('.method')")
  await P.has('onglet profil actif', "document.querySelector('.tabs [aria-current]').innerText.includes('Profil')")
  await P.has('lecture du ciel', T + ".includes('80 à 100 %')||" + T + ".includes('à 100 %')")
  await P.shot('91-apropos')
  await P.ev('history.back()')
  await P.wait(T + ".includes('Langue')")
  const E = await page(0, 'en')
  await E.open('/?u=bob#/apropos')
  await E.wait("document.querySelector('.method')")
  await noFr(E, 'à propos')
  await E.shot('92-about')
}
run.marque = async () => {
  const P = await page()
  const vu = "document.querySelector('.flag[aria-pressed]')"
  await P.open('/?u=mk1#/')
  await P.wait("document.querySelector('.today')")
  await P.has('sans marque : pas de tuile', "!document.querySelector('.marked')")
  await P.open('/?u=mk1&a=1#/session/marques')
  await P.wait(T + ".includes('Rien à revoir')")
  await P.ev("location.hash='#/sujets/iam'")
  await P.click('Marquer à retravailler')
  await P.has('marqué', vu + ".getAttribute('aria-pressed')==='true'")
  await P.shot('80-sujet-marque')
  await P.ev("location.hash='#/sujets'")
  await P.wait("[...document.querySelectorAll('h2')].some(h=>h.innerText==='À retravailler')")
  await P.has('un service dans la liste', "document.querySelector('main section .list').children.length===1")
  await P.shot('81-liste')
  await P.ev("location.hash='#/faq/lambda'")
  await P.click('Marquer à retravailler')
  await P.ev("location.hash='#/faq'")
  await P.wait(
    "[...document.querySelectorAll('h2')].some(h=>h.innerText==='À retravailler')&&document.querySelector('main section .list').children.length===2",
  )
  await P.shot('82-faq')
  await P.ev("location.hash='#/'")
  await P.wait("document.querySelectorAll('.marked li').length===2")
  await P.has('tuile avant les révisions', "document.querySelector('.marked li').innerText.includes('IAM')")
  await P.ev("document.querySelector('.marked').scrollIntoView({block:'center'})")
  await P.shot('83-accueil')
  await P.ev(
    'window.f0=fetch;window.last=null;window.fetch=async(...a)=>{const r=await f0(...a);if(/session\\?marked/.test(a[0]))r.clone().json().then(j=>{window.last=j});return r}',
  )
  await P.click("M'y entraîner")
  await P.wait('window.last')
  await P.has(
    'dix questions des services marqués',
    "last.questions.length===10&&last.questions.every(q=>q.topics.some(t=>['iam','lambda'].includes(t.id)))",
  )
  await P.answer()
  await P.ev("document.querySelector('.close').click()")
  await P.wait("location.hash==='#/sujets'")
  await P.ev("location.hash='#/parcours/iam'")
  await P.click('À retravailler, retirer')
  await P.ev("location.hash='#/'")
  await P.wait("document.querySelectorAll('.marked li').length===1")
  await P.has('IAM retiré, Lambda reste', "document.querySelector('.marked li').innerText.includes('Lambda')")
  const O = await page(1)
  await small(O)
  await O.open('/?u=mk3#/sujets/vpc')
  await O.wait(vu)
  const ids = ['vpc', 'rds', 'iam', 'transit-gateway', 'organizations']
  for (const i of ids) {
    await O.ev(`location.hash='#/sujets/${i}'`)
    await w(400)
    await O.click('Marquer à retravailler')
  }
  await O.ev("location.hash='#/'")
  await O.wait("document.querySelectorAll('.marked li').length===4&&" + T + ".includes('Voir les 5 services')")
  await O.ev("document.querySelector('.marked').scrollIntoView({block:'center'})")
  await O.shot('84-accueil-320-sombre')
  const E = await page(0, 'en')
  await E.open('/?u=mk3#/')
  await E.wait("document.querySelector('.marked')")
  await noFr(E, 'accueil marqué')
  await E.ev("location.hash='#/sujets'")
  await E.wait("[...document.querySelectorAll('h2')].some(h=>h.innerText==='To work on')")
  await noFr(E, 'services marqués')
  await E.ev("location.hash='#/sujets/vpc'")
  await E.wait(vu)
  await E.has('marque retrouvée', vu + ".getAttribute('aria-pressed')==='true'")
  await noFr(E, 'sujet marqué')
}
run.fiches = async () => {
  const P = await page()
  for (const [id, n] of [
    ['ec2', 'Dedicated Host'],
    ['gcp-gce', 'Image de machine'],
  ]) {
    await P.open('/?u=admZ#/faq/' + id)
    await P.wait("document.querySelector('.objects')")
    await w(400)
    await P.has(id + ' sans débordement', 'document.documentElement.scrollWidth<=innerWidth')
    await P.ev(`[...document.querySelectorAll('.objects dt')].find(d=>d.innerText==='${n}').scrollIntoView({block:'center'})`)
    await w(300)
    await P.shot('500-' + id)
  }
  const O = await page(1, 'en')
  await small(O)
  for (const id of ['s3', 'gcp-sql']) {
    await O.open('/?u=v2#/faq/' + id)
    await O.wait("document.querySelector('.objects')")
    await noFr(O, id)
    await O.has(id + ' 320', 'document.documentElement.scrollWidth<=innerWidth')
    await O.ev("document.querySelectorAll('.objects dt')[11].scrollIntoView({block:'center'})")
    await w(300)
    await O.shot('501-' + id)
  }
}
run.voisines = async () => {
  const P = await page()
  const h1 = (n) => `document.querySelector('h1')?.innerText.includes('${n}')`
  await P.open('/?u=v1#/faq/iam')
  await P.wait("document.querySelector('.pager')")
  await P.has(
    'première : pas de précédente',
    "document.querySelectorAll('.head .turn a').length===1&&document.querySelectorAll('.pager a').length===1",
  )
  await P.shot('90-premiere')
  await P.click('FAQ suivante')
  await P.wait("location.hash==='#/faq/organizations'&&" + h1('Organizations'))
  await P.has('retour en haut', 'scrollY===0')
  await P.shot('91-haut')
  await P.ev("document.querySelector('.pager').scrollIntoView({block:'center'})")
  await P.shot('92-bas')
  await P.ev("document.querySelector('.turn a:last-child').click()")
  await P.wait(h1('VPC'))
  await P.ev("document.querySelector('.turn a').click()")
  await P.wait(h1('Organizations'))
  await P.ev("[...document.querySelectorAll('.parts button')].at(-1).click()")
  await P.click('FAQ suivante')
  await P.wait(h1('VPC'))
  await P.has('la suivante repart de Comprendre', "document.querySelector('.parts button').getAttribute('aria-pressed')==='true'")
  await P.ev("document.querySelector('.turn a').click()")
  await P.wait(h1('Organizations'))
  await P.ev("location.hash='#/faq/sagemaker'")
  await P.wait(h1('SageMaker') + "&&document.querySelector('.pager')")
  await P.has(
    'dernière : pas de suivante',
    "document.querySelectorAll('.pager a').length===1&&document.querySelector('.pager').innerText.includes('précédente')",
  )
  await P.ev("location.hash='#/sujets/iam'")
  await P.wait("document.querySelector('.filters')")
  await P.has('pas de flèches sur les questions', "!document.querySelector('.turn')")
  await P.has('plus de volet FAQ', "!document.querySelector('main .segments')")
  await P.shot('95-sujet-lien')
  await P.click('Lire la FAQ')
  await P.wait("location.hash==='#/faq/iam'&&document.querySelector('.pager')")
  await P.ev("location.hash='#/sujets/organizations/faq'")
  await P.wait("location.hash==='#/faq/organizations'&&" + h1('Organizations'))
  await P.has('ancienne adresse suivie', true)
  let n = 1
  await P.ev("location.hash='#/faq/iam'")
  await P.wait(h1('IAM') + "&&location.hash==='#/faq/iam'")
  const vus = new Set(['#/faq/iam'])
  while (await P.ev("!!document.querySelector('.pager .next')")) {
    const a = await P.ev("document.querySelector('.pager .next').getAttribute('href')")
    await P.ev("document.querySelector('.pager .next').click()")
    await P.wait(
      `location.hash==='${a}'&&document.querySelector('.pager')&&document.querySelector('.pager .next')?.getAttribute('href')!=='${a}'`,
    )
    vus.add(a)
    if (++n > 40) break
  }
  checks.push(['32 FAQ enchaînées : ' + n, n === 32 && vus.size === 32])
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=v2#/faq/transit-gateway')
  await O.wait("document.querySelector('.pager')")
  await O.has(
    'flèches de 44 px',
    "[...document.querySelectorAll('.turn a')].every(a=>a.offsetWidth>=44&&a.offsetHeight>=44&&a.getAttribute('aria-label'))",
  )
  await noFr(O, 'voisines')
  await O.shot('93-haut-320')
  await O.ev("document.querySelector('.pager').scrollIntoView({block:'center'})")
  await O.shot('94-bas-320')
}
run.certif = async () => {
  const P = await page()
  const lab = "document.querySelector('.cert')?.innerText"
  await P.open('/?u=admX#/')
  await P.wait(lab)
  await P.has('AWS par défaut', lab + "==='AWS SAP-C03'&&!!document.querySelector('.today')")
  await P.click('AWS SAP-C03')
  await P.wait("document.querySelector('dialog[open] .certs')&&" + T + ".includes('de préparation')")
  await P.shot('91-choix')
  await P.ev("[...document.querySelectorAll('.certs button')][1].click()")
  await P.wait(lab + "==='Google Cloud PCA'&&document.querySelectorAll('.outlook').length===6")
  await P.has('feuille fermée, focus sur le bouton', "!document.querySelector('dialog[open]')&&document.activeElement.className==='cert'")
  await P.shot('92-accueil-gcp')
  await P.ev("location.hash='#/sujets'")
  await P.wait("document.querySelectorAll('.topic').length>=3")
  await P.has('sujets suit', lab + "==='Google Cloud PCA'")
  await P.shot('93-questions-gcp')
  await P.ev("location.hash='#/faq'")
  await P.wait("document.querySelector('.search')")
  await P.shot('94-faq-gcp')
  for (const id of ['gcp-iam', 'gcp-vpc', 'gcp-run']) {
    await P.ev(`location.hash='#/faq/${id}'`)
    await P.wait("document.querySelector('.sources')&&document.querySelectorAll('details,.object').length>=20")
    await P.has(id + ' sans débordement', 'document.documentElement.scrollWidth<=innerWidth')
    await P.shot('94-' + id)
  }
  await P.ev("location.hash='#/examen'")
  await P.wait(T + '.includes("60 questions de l\'examen")')
  await P.has('examen complet proposé', "!!document.querySelector('.formats button')&&!" + T + ".includes('complet arrive')")
  await P.shot('95-examen-gcp')
  await P.open('/?u=admX&r=1#/')
  await P.wait(lab + "==='Google Cloud PCA'")
  await P.has('choix gardé après rechargement', true)
  await P.ev("location.hash='#/faq/iam'")
  await P.wait("document.querySelector('.pager')")
  await P.ev("location.hash='#/faq'")
  await P.wait("document.querySelector('.search')")
  await P.has('un lien AWS ramène à AWS', lab + "==='AWS SAP-C03'")
  const N = await page()
  await N.open('/?u=bob#/')
  await N.wait(lab)
  await N.wait("document.querySelector('.today')")
  await w(500)
  await N.has('sélecteur visible pour tous', lab + "==='AWS SAP-C03'")
  await N.has('déjà commencé : pas de premier choix', "!document.querySelector('#first-choice')")
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=admX#/')
  await O.click('AWS SAP-C03')
  await O.wait(T + ".includes('ready')")
  await noFr(O, 'choix')
  await O.shot('97-choix-320')
  await O.ev("[...document.querySelectorAll('.certs button')][1].click()")
  await O.wait("document.querySelectorAll('.outlook').length===6")
  await noFr(O, 'pca')
  await O.ev("location.hash='#/faq/gcp-run'")
  await O.wait("document.querySelector('.sources')")
  await noFr(O, 'faq cloud run')
  await O.shot('98-gcp-320')
  await O.ev("location.hash='#/examen'")
  await O.wait(T + ".includes('60 questions')")
  await noFr(O, 'pca examen')
}
run.claude = async () => {
  const P = await page()
  const lab = "document.querySelector('.cert')?.innerText"
  const tabs = "[...document.querySelectorAll('.tabs a')].map(a=>a.innerText.trim()).join()"
  await P.open('/?u=admC#/')
  await P.wait(lab)
  await P.click('AWS SAP-C03')
  await P.wait("document.querySelectorAll('dialog[open] .certs button').length===3")
  await P.wait("[...document.querySelectorAll('.certs button')][2].innerText.includes('de préparation')")
  await P.has('claude : préparation affichée', true)
  await P.ev("[...document.querySelectorAll('.certs button')][2].click()")
  await P.wait(lab + "==='Claude CCAR-F'&&document.querySelectorAll('.outlooks li').length===5")
  await P.has('claude : onglets sans examen', tabs + "==='Accueil,FAQ,Questions,Profil'")
  await P.has('claude : accueil sans date ni examen blanc', "!/Choisir ma date|examen blanc|AWS|Google|NaN/.test(document.querySelector('main').innerText)&&!document.querySelector('[type=date]')")
  await P.shot('409-claude-accueil')
  await P.ev("location.hash='#/faq'")
  await P.wait("document.querySelectorAll('main .topic').length===11")
  await P.has('claude : ni service ni AWS', "!/Par service|AWS|Google/.test(document.querySelector('main').innerText)")
  await P.shot('410-claude-faq')
  await P.ev("location.hash='#/faq/cca-loop'")
  await P.wait("document.querySelector('.sources')")
  await P.has('claude : fiche', "!/NaN|sur 0/.test(" + T + ")&&" + T + ".includes('0 question réussie sur 2')&&" + T + ".includes('Sur le site Anthropic')&&" + T + ".includes('pas encore relu')")
  await P.shot('411-claude-fiche')
  await P.click('Marquer à retravailler')
  await w(500)
  await P.ev("location.hash='#/examen'")
  await P.wait("location.hash==='#/programme'&&document.querySelectorAll('.syllabus li').length===5")
  await P.has('claude : examen mène au programme', T + ".includes('27 %')&&" + T + ".includes('4 scénarios')&&!/AWS|Google/.test(document.querySelector('main').innerText)")
  await P.shot('416-claude-programme')
  await P.ev("location.hash='#/sujets'")
  await P.wait("document.querySelectorAll('main .topic').length>=11")
  await P.has('claude : questions par sujet', "/Par sujet/.test(" + T + ")&&!/service|AWS|Google/i.test(document.querySelector('main').innerText)")
  await P.shot('417-claude-sujets')
  await P.ev("location.hash='#/domaines'")
  await P.wait(T + ".includes('Architecture agentique et orchestration')")
  await P.shot('418-claude-domaines')
  await P.ev("location.hash='#/parcours'")
  await P.wait("document.querySelectorAll('.trail li').length===11")
  await P.has('claude : parcours sans examen blanc', '!/examen blanc/i.test(' + T + ')')
  await P.shot('419-claude-parcours')
  await P.ev("location.hash='#/session/question/cca-d1-01'")
  await P.wait("document.querySelectorAll('.option').length===4")
  await P.has('claude : scénario joint', T + ".includes('Scénario : Customer support agent')")
  await P.ev("document.querySelector('details.case summary').click()")
  await P.shot('420-claude-question')
  await P.ev("[...document.querySelectorAll('.option')].find(o=>o.innerText.includes('Continue while')).click()")
  await P.click('Valider')
  await P.wait("document.querySelector('.takeaway')")
  await P.has('claude : correction', T + ".includes('Bien vu')&&/Certitude.9.10/.test(" + T + ")&&" + T + ".includes('documentation Anthropic')&&" + T + ".includes('FAQ : Boucle agentique')")
  await P.shot('421-claude-correction')
  await P.ev("location.hash='#/faq/architectures'")
  await P.wait("document.querySelectorAll('main .faq').length===33")
  await P.has('claude : architectures', '!/assemblages de services/.test(' + T + ')')
  await P.ev("location.hash='#/profil'")
  await P.wait("document.querySelector('main h2')")
  await w(500)
  await P.has("claude : pas de date d'examen", "!document.querySelector('[type=date]')")
  await P.open('/?u=admC&r=1#/')
  await P.wait(lab + "==='Claude CCAR-F'&&document.querySelectorAll('.outlooks li').length===5")
  await P.has('claude : choix gardé sur cet appareil', "document.documentElement.dataset.cert==='cca'")
  await P.has('claude : marque retrouvée', T + ".includes('À retravailler')")
  await P.click('Claude CCAR-F')
  await P.wait("document.querySelector('dialog[open] .certs')")
  await P.ev("[...document.querySelectorAll('.certs button')][0].click()")
  await P.wait(lab + "==='AWS SAP-C03'&&document.querySelectorAll('.tabs a').length===5&&document.querySelectorAll('.outlooks li').length===5")
  await P.has('claude : sa marque reste absente en aws', '!' + T + ".includes('À retravailler')")
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=admD#/faq/cca-hooks')
  await O.wait(lab + "==='Claude CCAR-F'||document.querySelector('.sources')")
  await O.wait("document.querySelector('.sources')")
  await noFr(O, 'fiche claude')
  await O.has('claude 320 sans débordement', 'document.documentElement.scrollWidth<=innerWidth')
  await O.shot('412-claude-320')
  await O.ev("location.hash='#/faq'")
  await O.wait("document.querySelectorAll('main .topic').length>=11")
  await noFr(O, 'faq claude')
  await O.shot('413-claude-faq-320')
  for (const [to, ready] of [['', "document.querySelectorAll('.outlooks li').length===5"], ['sujets', "document.querySelectorAll('main .topic').length>=11"], ['programme', "document.querySelector('.syllabus')"], ['parcours', "document.querySelector('.trail')"], ['session/question/cca-d4-05', "document.querySelector('details.case')"]]) {
    await O.ev(`location.hash='#/${to}'`)
    await O.wait(ready)
    await noFr(O, 'claude ' + (to || 'accueil'))
    await O.has('claude 320 : ' + (to || 'accueil'), 'document.documentElement.scrollWidth<=innerWidth')
    await O.shot('422-claude-320-' + (to.split('/')[0] || 'accueil'))
  }
  const D = await page()
  await q('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, D.s)
  await D.open('/?u=admE#/faq/cca-mcp')
  await D.wait("document.querySelector('.sources')")
  await D.shot('414-claude-1280')
  await D.ev("location.hash='#/faq'")
  await D.wait("document.querySelectorAll('main .topic').length>=11")
  await D.shot('415-claude-faq-1280')
  await D.ev("location.hash='#/'")
  await D.wait("document.querySelectorAll('.outlooks li').length===5")
  await D.shot('423-claude-accueil-1280')
  await D.ev("location.hash='#/session/question/cca-d3-03'")
  await D.wait("document.querySelector('details.case')")
  await D.shot('424-claude-question-1280')
}
run.choix = async () => {
  const P = await page()
  const lab = "document.querySelector('.cert')?.innerText"
  await P.open('/?u=newch#/')
  await P.wait("document.querySelector('#first-choice')")
  await w(600)
  await P.has(
    'trois choix, AWS par défaut',
    "document.querySelectorAll('.certs button').length===3&&document.querySelector('.certs [aria-current]').innerText.includes('SAP-C03')",
  )
  await P.shot('400-choix')
  await P.click('Google Cloud PCA')
  await P.wait(lab + "==='Google Cloud PCA'&&document.querySelectorAll('.outlook').length===6&&document.querySelector('#first-choice')")
  await w(500)
  await P.has(
    'test de niveau PCA',
    T + ".includes('12 questions')&&document.querySelector('.certs [aria-current]').innerText.includes('PCA')",
  )
  await P.shot('401-choix-pca')
  await P.has('sans débordement', 'document.documentElement.scrollWidth<=innerWidth')
  const M = await page()
  await M.open('/?u=newch#/')
  await M.wait(lab + "==='Google Cloud PCA'")
  await M.has('choix gardé sur un autre appareil', true)
  await M.ev("[...document.querySelectorAll('.certs button')][0].click()")
  await M.wait(lab + "==='AWS SAP-C03'&&document.querySelectorAll('.outlook').length===5")
  await M.has('retour à AWS', true)
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=newen#/')
  await O.wait("document.querySelector('#first-choice')")
  await w(500)
  await noFr(O, 'premier choix')
  await O.has('320 sans débordement', 'document.documentElement.scrollWidth<=innerWidth')
  await O.shot('402-choix-320')
}
run.cas = async () => {
  const P = await page()
  await P.open('/?u=admY#/')
  await P.wait("document.querySelector('.cert')")
  await P.click('AWS SAP-C03')
  await P.wait(
    "document.querySelectorAll('dialog[open] .certs button').length===3&&!document.querySelector('.certs').innerText.includes('…')",
  )
  await P.ev("[...document.querySelectorAll('.certs button')][1].click()")
  await P.wait("document.querySelectorAll('.outlook').length===6")
  await P.ev("location.hash='#/session/question/p6-11/gcp-ops'")
  await P.wait("document.querySelector('details.case')")
  await P.shot('300-cas')
  await P.has('cas replié', "!document.querySelector('.case').open&&" + T + ".includes('EHR Healthcare')")
  await P.ev("document.querySelector('.case summary').click()")
  await w(600)
  await P.has('cas ouvert', T + ".includes('Active Directory')&&document.querySelector('.case a').href.includes('ehr_healthcare')")
  await P.shot('301-cas-ouvert')
  await P.ev("location.hash='#/session/question/p6-09/gcp-ops'")
  await P.wait(T + ".includes('online pharmacy')")
  await P.has('sans cas', "!document.querySelector('.case')")
}
run.teinte = async () => {
  for (const d of [0, 1]) {
    const P = await page(d)
    await q(
      'Page.addScriptToEvaluateOnNewDocument',
      { source: `try{localStorage.setItem('eclaircie.theme','${d ? 'dark' : 'light'}')}catch{}` },
      P.s,
    )
    const lab = "document.querySelector('.cert')?.innerText"
    const bar =
      "document.querySelector('meta[name=theme-color]').content===getComputedStyle(document.querySelector('.wash')??document.body).backgroundColor"
    await P.open('/?u=adm' + (d ? 'T' : 'U') + '#/')
    await P.wait(lab + "&&document.querySelector('.outlook')")
    for (const [c, topic] of [
      ['sap', 'iam'],
      ['pca', 'gcp-iam'],
    ]) {
      if (c === 'pca') {
        await P.ev("location.hash='#/'")
        await P.wait(lab)
        await P.click('AWS SAP-C03')
        await P.wait("document.querySelector('.certs button')")
        await P.ev("[...document.querySelectorAll('.certs button')][1].click()")
        await P.wait(lab + "==='Google Cloud PCA'&&document.querySelectorAll('.outlook').length===6")
      }
      await P.has(c + ' teinte', `document.documentElement.dataset.cert==='${c}'`)
      await P.has(c + ' barre', bar)
      await P.shot(`t-${c}-${d}-accueil`)
      await P.ev("location.hash='#/faq'")
      await P.wait("document.querySelector('.topic')")
      await P.shot(`t-${c}-${d}-faq`)
      await P.ev(`location.hash='#/faq/${topic}'`)
      await P.wait("document.querySelector('.objects')")
      await P.shot(`t-${c}-${d}-fiche`)
    }
    await P.open('/?r=2&u=adm' + (d ? 'T' : 'U') + '#/')
    await P.wait(lab + "==='Google Cloud PCA'")
    await P.has('gardée au rechargement', "document.documentElement.dataset.cert==='pca'&&" + bar)
  }
}
run.bas = async () => {
  const P = await page()
  await P.open('/?u=bas#/')
  await P.wait("document.querySelector('.outlook')")
  for (const z of [0, 34, 0]) {
    const r = await q('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: z } }, P.s)
    if (r?.message) checks.push(['zone de sécurité simulée : ' + r.message, false])
    for (const h of ['', 'sujets', 'faq', 'faq/iam', 'examen', 'profil', 'parcours']) {
      await P.ev(`location.hash='#/${h}'`)
      for (const [n, d] of [
        ['pendant', 80],
        ['après', 700],
      ]) {
        await w(d)
        checks.push([
          `bas ${z}px ${h || 'accueil'} ${n}`,
          await P.ev(
            "(()=>{const n=document.querySelector('.tabs'),b=n.getBoundingClientRect();return Math.abs(b.bottom-innerHeight)<1&&b.left===0&&[...n.querySelectorAll('a')].every(a=>a.getBoundingClientRect().bottom<=innerHeight-" +
              z +
              ')})()',
          ),
        ])
      }
      await P.ev('scrollTo(0,99999)')
      await w(150)
      checks.push([
        `bas ${z}px ${h || 'accueil'} fin de page`,
        await P.ev(
          "(()=>{const b=document.querySelector('.tabs').getBoundingClientRect(),l=document.querySelector('main').lastElementChild.getBoundingClientRect();return Math.abs(b.bottom-innerHeight)<1&&l.bottom<=b.top})()",
        ),
      ])
      if (z === 34 && ['', 'faq/iam'].includes(h)) await P.shot('bas-' + (h ? 'fiche' : 'accueil'))
    }
  }
  await P.ev("location.hash='#/'")
  await w(600)
  await P.ev('scrollTo(0,0)')
  await P.shot('bas-accueil')
}
run.bureau = async () => {
  for (const [d, u, c] of [
    [0, 'pcL', 'sap'],
    [1, 'pcD', 'pca'],
  ]) {
    const P = await page(d)
    await q('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, P.s)
    await q(
      'Page.addScriptToEvaluateOnNewDocument',
      { source: `try{localStorage.setItem('eclaircie.theme','${d ? 'dark' : 'light'}')}catch{}` },
      P.s,
    )
    await P.open('/?u=adm' + u + '#/')
    await P.wait("document.querySelector('.outlook')")
    if (c === 'pca') {
      await w(800)
      await P.click('AWS SAP-C03')
      await P.wait("document.querySelector('.certs button')")
      await P.ev("[...document.querySelectorAll('.certs button')][1].click()")
      await P.wait("document.querySelectorAll('.outlook').length===6")
    }
    const t = c === 'pca' ? 'gcp-iam' : 'iam'
    for (const [n, h] of [
      ['accueil', ''],
      ['questions', 'sujets'],
      ['service', 'sujets/' + t],
      ['faq', 'faq'],
      ['fiche', 'faq/' + t],
      ['parcours', 'parcours'],
      ['examen', 'examen'],
      ['profil', 'profil'],
      ['question', 'session/sujet/' + t],
    ]) {
      await P.ev(`location.hash='#/${h}'`)
      await w(700)
      await P.shot(`b-${c}-${n}`)
      if (n === 'fiche') {
        await P.ev('scrollTo(0,900)')
        await P.shot('defile-' + c)
        await P.ev("location.hash='#/'")
        await P.wait("document.querySelector('.outlook')")
        await P.ev('scrollTo(0,260)')
        await P.shot('defile-accueil-' + c)
        await P.ev("location.hash='#/faq/" + t + "'")
        await P.wait("document.querySelector('.parts')")
        await P.ev('scrollTo(0,0)')
        await q('Emulation.setDeviceMetricsOverride', { width: 960, height: 700, deviceScaleFactor: 1, mobile: false }, P.s)
        await P.shot('petit-' + c)
        await q('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, P.s)
      }
    }
  }
}
// Un bloc par domaine : sa couleur, son icône, son niveau, et un seul conseil.
run.domaines = async () => {
  const V = (mastery, seen) =>
    `const f=fetch;window.fetch=async(...a)=>{const r=await f(...a);const u=String(a[0].url??a[0]);if(!/dashboard/.test(u))return r;const j=await r.json();j.domains.forEach((d,i)=>{d.mastery=${JSON.stringify(mastery)}[i];d.seen=${seen}});return new Response(JSON.stringify(j),{status:r.status,headers:r.headers})}`
  for (const [n, mastery, seen, width, d, l, conseil] of [
    ['390', [86, 64, 41, 18, 7], 20, 390, 1, 'fr', 1],
    ['320', [86, 64, 41, 18, 7], 20, 320, 1, 'en', 1],
    ['1280', [86, 64, 41, 18, 7], 20, 1280, 0, 'fr', 1],
    ['debut', [0, 0, 0, 0, 0], 0, 390, 0, 'fr', 0],
    ['fini', [100, 100, 100, 100, 100], 20, 390, 1, 'fr', 0],
  ]) {
    const P = await page(d, l)
    await q('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('eclaircie.theme','${d ? 'dark' : 'light'}')}catch{};` + V(mastery, seen) }, P.s)
    await q('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 960 }, P.s)
    await P.open('/?u=v1#/')
    for (const [where, hash] of [['accueil', '#/'], ['liste', '#/domaines']]) {
      await P.ev(`location.hash='${hash}'`)
      await P.wait("document.querySelectorAll('.outlook').length===5" + (where === 'liste' ? "&&document.querySelector('.stack > .outlook')" : ''))
      await w(1100)
      const all = "[...document.querySelectorAll('.outlook')]"
      await P.has(`${where} ${n} niveaux`, all + `.every((o,i)=>/(Niveau|Level) [1-5]\\/5/.test(o.innerText)&&o.innerText.replace(/\\s/g,'').includes(${JSON.stringify(mastery)}[i]+'%'))`)
      await P.has(`${where} ${n} couleurs`, `new Set(${all}.map(o=>getComputedStyle(o.querySelector('strong')).color)).size===5&&new Set(${all}.map(o=>o.querySelector('.dial .icon path').getAttribute('d'))).size===5`)
      await P.has(`${where} ${n} conseil`, `document.querySelectorAll('.outlook[data-advised]').length===${conseil}`)
      await P.has(`${where} ${n} largeur`, 'document.documentElement.scrollWidth<=innerWidth&&' + all + '.every(o=>o.scrollWidth<=o.clientWidth+1)')
      await P.ev("document.querySelector('.outlook').scrollIntoView({block:'start'})")
      await P.ev("scrollBy(0,-90)")
      await w(200)
      await P.shot(`domaines-${where}-${n}`)
    }
  }
}
run.programme = async () => {
  const P = await page()
  await P.open('/?u=new#/')
  await P.click("Voir d'abord ce que l'examen attend")
  await P.wait("document.querySelector('.syllabus')")
  await P.has(
    'cinq domaines, 100 %',
    "[...document.querySelectorAll('.syllabus b')].reduce((n,b)=>n+parseFloat(b.innerText),0)===100&&document.querySelectorAll('.syllabus li').length===5",
  )
  await P.has('onglet Examen', "document.querySelector('.tabs [aria-current]').innerText.includes('Examen')")
  await P.shot('90-programme')
  await P.ev("document.querySelector('.guide').scrollIntoView({block:'center'})")
  await P.shot('91-format')
  await P.click('Examen')
  await P.wait("location.hash==='#/examen'")
  await P.shot('92-examen')
  await P.click("Ce que l'examen attend")
  await P.wait("location.hash==='#/programme'")
  await P.open('/?u=prg#/')
  await P.wait("document.querySelector('.outlook')")
  await P.ev("document.querySelector('.home-col .guide').scrollIntoView({block:'center'})")
  await P.shot('93-accueil')
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=prg#/programme')
  await O.wait("document.querySelector('.syllabus')")
  await noFr(O, 'programme')
  await O.shot('95-programme-320')
}
run.pca = async () => {
  const P = await page()
  const lab = "document.querySelector('.cert')?.innerText"
  const sw = async (from, i) => {
    await P.click(from)
    await P.wait(
      "document.querySelectorAll('dialog[open] .certs button').length===3&&!document.querySelector('.certs').innerText.includes('…')",
    )
    await P.ev(`[...document.querySelectorAll('.certs button')][${i}].click()`)
  }
  await P.open('/?u=admA#/')
  await P.wait(lab)
  await P.wait("document.querySelector('.today')")
  await sw('AWS SAP-C03', 1)
  await P.wait(lab + "==='Google Cloud PCA'&&document.querySelectorAll('.outlook').length===6")
  await P.has('accueil pca, étapes', '/sur 1\\d/.test(' + T + ')')
  await w(1200)
  await P.has('accueil pca sans rien d’AWS', "!/AWS|SAP-C03/.test(document.querySelector('main').innerText)")
  await P.shot('200-accueil')
  await P.click('Questions')
  await w(900)
  checks.push(['sujets ' + (await P.ev("document.querySelectorAll('.topic').length")), true])
  await P.shot('201-questions')
  await P.ev("location.hash='#/domaines'")
  await P.wait("document.querySelectorAll('.domain').length===6")
  await P.has('17,5 %', '/17,5\\s%/.test(' + T + ')')
  await P.shot('202-domaines')
  await P.ev("location.hash='#/session/6/domaines'")
  await P.answer()
  await P.wait(T + ".includes('Lire la documentation Google Cloud')")
  await P.has('domaine 6', T + ".includes('Excellence de la solution')")
  await P.ev("document.querySelector('.close').click()")
  await w(400)
  await P.ev("location.hash='#/'")
  await P.wait(T + ".includes('Reprendre')")
  await sw('Google Cloud PCA', 0)
  await P.wait(lab + "==='AWS SAP-C03'&&document.querySelectorAll('.outlook').length===5")
  await P.has('session pca absente en aws', '!' + T + ".includes('Reprendre')")
  await sw('AWS SAP-C03', 1)
  await P.wait(T + ".includes('Reprendre')")
  await P.has('session pca retrouvée', true)
  await P.ev("location.hash='#/faq/gcp-iam'")
  await P.wait("document.querySelector('.sources')")
  await P.has('source google', T + ".includes('Sur le site Google Cloud')&&!document.querySelector('.sources').innerText.includes('FAQ')")
  await P.shot('203-faq')
  await P.ev("location.hash='#/faq/iam'")
  await P.wait(T + ".includes('Sur le site AWS')")
  await P.ev("location.hash='#/parcours/gcp-iam'")
  await w(900)
  await P.ev("location.hash='#/parcours'")
  await P.wait("document.querySelector('.cert,h1')")
  await w(400)
  await P.has('parcours pca', T + ".includes('3')&&!" + T + ".includes('31')")
  await P.ev("location.hash='#/examen'")
  await P.wait(T + ".includes('60 questions')")
  await P.has('durées', T + ".includes('2 heures')&&" + T + ".includes('20 questions')&&" + T + ".includes('40 minutes')")
  await P.shot('204-examen')
  await P.click('Format court')
  await P.wait("document.querySelector('dialog[open]')")
  await P.has('feuille', T + ".includes('20 questions en 40 minutes')")
  await P.click('Lancer le chronomètre')
  await P.wait('/examen\\/.{30}/.test(location.hash)')
  const ex = await P.ev('location.hash')
  await P.ev("location.hash='#/examen'")
  await P.wait(T + '.includes("Reprendre l\'examen")')
  await sw('Google Cloud PCA', 0)
  await P.wait(T + ".includes('75 questions')")
  await P.has('examen pca absent en aws', '!' + T + '.includes("Reprendre l\'examen")')
  await P.ev(`location.hash='${ex}'`)
  await w(900)
  await P.ev("location.hash='#/examen'")
  await P.wait(T + '.includes("Reprendre l\'examen")')
  await P.has("l'adresse d'un examen ramène à sa certification", lab + "==='Google Cloud PCA'")
  await P.ev("location.hash='#/profil'")
  await P.wait("document.querySelector('[type=date]')")
  await P.has('date pca vide', T + ".includes('Date de ton examen Google Cloud PCA')&&!document.querySelector('[type=date]').value")
  await P.ev("location.hash='#/programme'")
  await P.wait("document.querySelector('.syllabus')")
  await P.has('programme pca', "document.querySelectorAll('.syllabus li').length===6")
  const M = await page()
  await M.open('/?u=admA#/')
  await M.wait(lab + "==='Google Cloud PCA'")
  checks.push(['autre appareil : dernier choix', true])
  const O = await page(1, 'en')
  await small(O)
  await O.open('/?u=admA#/')
  await O.wait(lab + "==='Google Cloud PCA'&&document.querySelector('.outlook')")
  await noFr(O, 'accueil pca')
  await O.shot('205-accueil-320')
  await O.ev("location.hash='#/examen'")
  await O.wait(T + ".includes('40 minutes')")
  await noFr(O, 'examen pca')
}
run.savoir = async () => {
  const on = '.know:has(:checked)',
    tick = (n) => `document.querySelectorAll('.objects .know')[${n}].click()`,
    count = (n) => `document.querySelector('.known-count').innerText.startsWith('${n} ')`
  const api = (u, path, body) =>
    `fetch('/api/${path}',{method:'${body ? 'POST' : 'GET'}',headers:{authorization:'Bearer ${u}','content-type':'application/json','x-today':'2026-12-25'}${body ? `,body:JSON.stringify(${body})` : ''}}).then(r=>r.json())`
  await Promise.all(
    [
      [0, 'fr', 390, 844],
      [1, 'en', 320, 640],
      [0, 'fr', 1280, 800],
    ].map(async ([d, l, w0, h0]) => {
      const P = await page(d, l),
        fr = l === 'fr',
        u = 'sav' + w0,
        n = `savoir ${w0} : `,
        show = "document.querySelector('.show-known input')",
        hidden = (k) => `document.querySelector('.hidden-note')?.innerText.includes('${fr ? k + ' éléments sus, masqués' : k + ' known items hidden'}')`,
        names = "[...document.querySelectorAll('.objects dt')].map(x=>x.innerText)"
      const fits = (what) => P.has(n + what + ' : largeur', 'document.documentElement.scrollWidth<=innerWidth')
      await q('Emulation.setDeviceMetricsOverride', { width: w0, height: h0, deviceScaleFactor: 1, mobile: w0 < 900 }, P.s)
      if (!d) await q('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] }, P.s)
      await P.open(`/?u=${u}#/faq/iam`)
      await P.wait("document.querySelector('.objects .know')")
      const first = await P.ev(names + '.slice(0,2)')
      // Coup sur coup : les deux doivent arriver au serveur.
      await P.ev("[...document.querySelectorAll('.objects .know')].slice(0,2).forEach(b=>b.click())")
      // Cochés, ils disparaissent aussitôt.
      await P.wait(hidden(2))
      await P.has(n + 'compte', count(2))
      await P.wait(`(async()=>(await ${api(u, 'topics/iam')}).known.length===2)()`, 'deux coches au serveur')
      await fits('tout')
      await P.has(n + 'interrupteur éteint', '!' + show + '.checked')
      await P.has(n + 'sus masqués', `${JSON.stringify(first)}.every(x=>!${names}.includes(x))`)
      await P.ev("document.querySelector('.known-count').scrollIntoView()")
      await P.shot('savoir-filtre-' + w0)
      // Une erreur : l'élément disparaît, puis se retrouve et se décoche.
      const third = await P.ev(names + '[0]')
      await P.ev(tick(0))
      await P.wait(hidden(3))
      await P.has(n + 'coché, disparu', `!${names}.includes(${JSON.stringify(third)})`)
      await P.ev(show + '.click()')
      await P.wait(`document.querySelectorAll('.objects ${on}').length===3`)
      await P.ev(`[...document.querySelectorAll('.objects > div')].find(d=>d.querySelector('dt').innerText===${JSON.stringify(third)}).querySelector('.know').click()`)
      await P.wait(`document.querySelectorAll('.objects ${on}').length===2`)
      await P.has(n + 'tout affiché', `${JSON.stringify(first)}.every(x=>${names}.includes(x))&&!document.querySelector('.hidden-note')`)
      await P.ev("location.hash='#/faq'")
      await P.wait(show)
      await P.has(n + "l'interrupteur vaut partout", show + '.checked')
      await P.open(`/?u=${u}&r=1#/faq/iam`)
      await P.wait(`document.querySelectorAll('.objects ${on}').length===2`, 'choix et coches gardés')
      await P.click(fr ? 'Choisir' : 'Choose')
      await P.ev("document.querySelector('.faq summary').click()")
      await P.ev("document.querySelector('.faq[open] .know').click()")
      await P.wait("document.querySelector('.faq .known-mark')")
      await P.has(n + 'coche droite', "getComputedStyle(document.querySelector('.faq[open] .known-mark .icon')).transform==='none'")
      await P.ev("document.querySelector('.faq').scrollIntoView({block:'center'})")
      await P.shot('savoir-question-' + w0)
      await P.wait(`(async()=>(await ${api(u, 'topics/iam')}).known.length===3)()`, 'question au serveur')
      // Ratée ensuite comme carte : elle est à apprendre.
      await P.ev(`(async()=>{const t=await ${api(u, 'topics/iam')};await ${api(u, 'learning', "{item:t.known.find(k=>!k.includes(':n-')),known:false}")}})()`)
      await P.open(`/?u=${u}&r=2#/faq/iam`)
      await P.wait(`document.querySelectorAll('.objects ${on}').length===2`)
      await P.click(fr ? 'Choisir' : 'Choose')
      await P.has(n + 'carte ratée : à apprendre', "!document.querySelector('.known-mark')")
      await P.click(fr ? 'Comprendre' : 'Understand')
      await P.ev("document.querySelectorAll('main .know:not(:has(:checked))').forEach(b=>b.click())")
      await P.ev(show + '.click()')
      await P.wait(`document.querySelector('.hidden-note')?.innerText.includes('${fr ? 'Tu sais tout ici.' : 'You know everything here.'}')`)
      await P.has(n + 'rien de vide', "!document.querySelector('.service,.objects')&&!!document.querySelector('.hidden-note ~ .secondary')")
      await P.ev("document.querySelector('.hidden-note').scrollIntoView({block:'center'})")
      await P.shot('savoir-tout-' + w0)
      const left = await P.ev("+document.querySelector('.known-count').innerText.match(/\\d+/g).reduce((a,b)=>b-a)")
      await P.ev("document.querySelector('.services button').click()")
      await w(150)
      await P.has(n + 'un service tout su mène au message', "document.activeElement.className==='hidden-note'")
      if (!fr) await noFr(P, n + 'page')
      await P.ev("location.hash='#/faq'")
      await P.wait(`document.querySelector('a[href="#/faq/iam"]')?.innerText.includes('${left} ${fr ? 'à apprendre' : 'to learn'}')`, 'reste dans la liste')
      await fits('liste')
      await P.shot('savoir-liste-' + w0)
      await P.ev("location.hash='#/parcours/iam'")
      await P.wait("document.querySelector('.hidden-note')")
      await P.has(n + 'parcours', "!document.querySelector('.objects')&&!!document.querySelector('.show-known')")
      await P.ev("location.hash='#/faq'")
      await P.wait("document.querySelector('.search input')")
      await P.ev(
        `(()=>{const i=document.querySelector('.search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify(first[0])});i.dispatchEvent(new Event('input',{bubbles:true}))})()`,
      )
      await P.wait("document.querySelector('.hidden-note')", 'su masqué dans la recherche')
      await P.has(n + 'absent des résultats', `!${names}.includes(${JSON.stringify(first[0])})`)
      await P.ev(show + '.click()')
      await P.has(n + 'rendu aux résultats', `${names}.includes(${JSON.stringify(first[0])})`)
      await P.ev(show + '.click()')
      await fits('recherche')
      await P.shot('savoir-recherche-' + w0)
      await P.ev("location.hash='#/faq/architectures'")
      await P.wait("document.querySelector('.family .faq')")
      await P.ev("document.querySelector('.family .faq summary').click();document.querySelector('.family .faq .know').click()")
      await P.wait("document.querySelector('.family .hidden-note')", 'architecture sue masquée')
      await fits('architectures')
      await P.shot('savoir-archi-' + w0)
      if (fr) return
      const F = await page()
      await F.open(`/?u=${u}#/faq/iam`)
      await F.wait("document.querySelector('.hidden-note')?.innerText.includes('Tu sais tout ici.')", 'mêmes coches en français')
    }),
  )
  // Revenir sur une FAQ filtrée n'ouvre pas la question d'à côté.
  const V = await page()
  await V.open('/?u=savRetour#/faq/iam')
  await V.wait("document.querySelector('.objects .know')")
  await V.click('Choisir')
  await V.ev("document.querySelector('.faq summary').click()")
  await V.ev("document.querySelector('.faq[open] .know').click()")
  await w(300)
  await V.ev("document.querySelector('.tabs a[href=\"#/examen\"]').click()")
  // L'adresse change avant la page : attendre la page.
  await V.wait("location.hash==='#/examen'&&!document.querySelector('.show-known')&&document.querySelector('main h1')")
  await w(500)
  await V.ev("[...document.querySelectorAll('.tabs a')].find(a=>a.innerText.includes('FAQ')).click()")
  await V.wait("location.hash==='#/faq/iam'&&document.querySelector('.hidden-note')")
  await w(800)
  await V.has('retour : aucune autre réponse ouverte', "!document.querySelector('.faq[open]')")
  // Une coche qui n'est pas encore partie reste à l'écran.
  const N = await page()
  await N.open('/?u=savReseau#/faq/iam')
  await N.wait("document.querySelector('.objects .know')")
  await N.ev(
    "(()=>{const f=window.fetch;window.loaded=0;window.fetch=async(u,o)=>{if(o?.method==='POST'&&String(u).includes('learning'))throw new TypeError('coupure');const r=await f(u,o);if(/topics\\/iam|api\\/faq/.test(u))window.loaded++;return r}})()",
  )
  await N.ev(tick(0))
  await N.ev("location.hash='#/faq'")
  await N.wait('window.loaded>=1')
  await w(400)
  await N.has('coche en attente : comptée dans la liste', `document.querySelector('a[href="#/faq/iam"]').innerText.includes('75 à apprendre')`)
  await N.ev("window.loaded=0;location.hash='#/faq/iam'")
  await N.wait('window.loaded>=1')
  await w(400)
  await N.has('coche en attente : encore sue', "document.querySelector('.hidden-note')?.innerText.includes('1 élément su, masqué')")
  const A = await page()
  await A.open('/?u=adm#/faq/iam')
  await A.wait("document.querySelector('.objects .want')&&document.querySelector('.objects .know')")
  await A.has(
    'deux cases avec libellé, côte à côte',
    "[...document.querySelectorAll('.objects > div')].every(d=>{const [a,b]=['.know','.want'].map(c=>d.querySelector('.marks '+c)),[x,y]=[a,b].map(e=>e?.getBoundingClientRect());return a?.querySelector('input[type=checkbox]')&&b?.querySelector('input[type=checkbox]')&&a.innerText.trim()==='Je sais déjà'&&b.innerText.trim()==='Manque de détails'&&x.top===y.top&&x.right<y.left})",
  )
  await A.ev("document.querySelector('.objects').scrollIntoView()")
  await A.shot('savoir-deux-cases')
  await q('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true }, A.s)
  await w(200)
  await A.has('deux cases à 320 px', "document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.marks')].every(m=>m.scrollWidth<=m.clientWidth)")
  await A.ev("document.querySelector('.objects').scrollIntoView()")
  await A.shot('savoir-deux-cases-320')
  for (const id of ['gcp-iam', 'cca-loop']) {
    const P = await page()
    await P.open(`/?u=savoir-${id}#/faq/${id}`)
    await P.wait("document.querySelector('.objects .know')", id)
    await P.ev(tick(0))
    await P.wait(`(async()=>(await ${api('savoir-' + id, 'topics/' + id)}).known.length===1)()`, id + ' au serveur')
  }
}
const only = process.argv[3]
await Promise.race([
  Promise.all(
    Object.entries(run)
      .filter(([n]) => (only ? n === only : !['clavier', 'pca'].includes(n)))
      .map(([n, f]) => f().catch((e) => checks.push([n + ' : ' + e.message, false]))),
  ),
  w(62000).then(() => checks.push(['temps dépassé : des suites ne sont pas finies', false])),
])
console.log(
  checks.filter((x) => x[1]).length,
  'vérifications passées ; échecs :',
  checks.filter((x) => !x[1]).map((x) => x[0]),
  'erreurs JS :',
  errs,
)
c.kill()
process.exit(checks.length && checks.every((x) => x[1]) && !errs.length ? 0 : 1)
