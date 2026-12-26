/**
 * Bütün sayfaları gerçek tarayıcıda açar; boş kalan ya da konsola hata yazan sayfayı bildirir.
 * Kullanım: npm run check:pages
 */
import { createServer } from 'vite'
import { launchBrowser, wait } from './browser.mjs'

const TAB_COUNT = 3
const OPEN_TIMEOUT_MS = 20_000
/** Sayfa göründükten sonra geç gelen veriler için beklenir. */
const SETTLE_MS = 700
const MIN_TEXT_LENGTH = 20
const MAX_PROBLEM_LENGTH = 400
const DEMO = { email: 'demo@example.com', password: 'demo123' }

const ROUTER = `document.querySelector('#app')?.__vue_app__?.config.globalProperties.$router`
const HAS_CONTENT = `(document.querySelector('main') ?? document.querySelector('#app'))
  ?.innerText.trim().length >= ${MIN_TEXT_LENGTH}`

async function until(tab, expression) {
  const deadline = Date.now() + OPEN_TIMEOUT_MS
  while (Date.now() < deadline) {
    if ((await tab.evaluate(`Boolean(${expression})`)) === true) return true
    await wait(100)
  }
  return false
}

/** Yönlendirmeler ve "bulunamadı" sayfası dışındaki adresler. */
const readRoutes = (tab) =>
  tab.evaluate(`(() => {
    const router = ${ROUTER}
    return router.getRoutes()
      .filter((route) => !route.redirect && !route.children.length && !route.path.includes('(.*)'))
      .map(({ path }) => ({
        path,
        hasParams: path.includes(':'),
        isGuest: !router.resolve(path.replace(/:\\w+/g, 'x')).matched.some((r) => r.meta.requiresAuth),
      }))
  })()`)

/** Sayfadaki bağlantılardan kayıt ayrıntısı adresleri: rota kalıbı → örnek adres. */
const readDetailLinks = (tab) =>
  tab.evaluate(`(() => {
    const router = ${ROUTER}
    return [...document.querySelectorAll('a[href^="/"]')]
      .map((link) => link.getAttribute('href').split(/[?#]/)[0])
      .map((href) => ({ href, route: router.resolve(href).matched.at(-1)?.path ?? '' }))
      .filter(({ route }) => route.includes(':') && !route.includes('(.*)'))
  })()`)

async function login(tab, base) {
  await tab.goto(`${base}/login`)
  if (!(await until(tab, `document.querySelector('input[type=password]')`))) {
    throw new Error('Giriş sayfası açılmadı')
  }
  await tab.evaluate(`(() => {
    const fill = (input, value) => {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    fill(document.querySelector('input[type=email]'), ${JSON.stringify(DEMO.email)})
    fill(document.querySelector('input[type=password]'), ${JSON.stringify(DEMO.password)})
    document.querySelector('form').requestSubmit()
  })()`)
  if (!(await until(tab, `location.pathname !== '/login'`))) {
    throw new Error('Demo hesapla giriş yapılamadı')
  }
  tab.takeProblems()
}

async function checkPage(tab, base, path) {
  tab.takeProblems()
  await tab.goto(base + path)
  const isOpen = await until(tab, `location.pathname === ${JSON.stringify(path)} && ${HAS_CONTENT}`)
  await wait(SETTLE_MS)
  // İçerik geldikten sonra da çökebilir
  const isStillOpen = isOpen && (await tab.evaluate(HAS_CONTENT)) === true
  const problems = [...(isStillOpen ? [] : ['Sayfa boş kaldı']), ...new Set(tab.takeProblems())]
  const links = isStillOpen ? ((await readDetailLinks(tab)) ?? []) : []
  console.log(`${problems.length ? '✗' : '✓'} ${path}`)
  return { path, problems, links }
}

/** Sekmeler sıradaki adresi paylaşarak ilerler. */
async function checkAll(tabs, base, paths) {
  const queue = paths.values()
  const lists = await Promise.all(
    tabs.map(async (tab) => {
      const results = []
      for (const path of queue) results.push(await checkPage(tab, base, path))
      return results
    }),
  )
  return lists.flat()
}

function report(results, missed) {
  const failed = results.filter(({ problems }) => problems.length)
  for (const { path, problems } of failed) {
    console.log(`\n${path}`)
    for (const problem of problems) console.log(`  ${problem.slice(0, MAX_PROBLEM_LENGTH)}`)
  }
  if (missed.length) {
    console.log(
      `\nÖrnek kaydına bağlantı bulunamadığı için bakılmayanlar:\n  ${missed.join('\n  ')}`,
    )
  }
  console.log(`\n${results.length - failed.length}/${results.length} sayfa sorunsuz`)
  return failed.length === 0
}

async function run(base, browser) {
  const tabs = [await browser.newTab()]
  await tabs[0].goto(`${base}/login`)
  if (!(await until(tabs[0], `${ROUTER} && ${HAS_CONTENT}`))) throw new Error('Uygulama açılmadı')
  const routes = await readRoutes(tabs[0])
  const pathsOf = (isGuest) =>
    routes.filter((r) => !r.hasParams && r.isGuest === isGuest).map((r) => r.path)

  const guest = await checkAll(tabs, base, pathsOf(true))
  while (tabs.length < TAB_COUNT) tabs.push(await browser.newTab())
  await Promise.all(tabs.map((tab) => login(tab, base)))
  const pages = await checkAll(tabs, base, pathsOf(false))

  // Her ayrıntı sayfasının bir örneği, görülen bağlantılardan açılır.
  // Düzenleme sayfalarının bağlantısı ayrıntı sayfasında olduğu için ikinci tur gerekir.
  const samplesOf = (results) =>
    new Map(results.flatMap(({ links }) => links.map(({ route, href }) => [route, href])))
  const first = samplesOf(pages)
  const details = await checkAll(tabs, base, [...first.values()])
  const second = [...samplesOf(details)].filter(([route]) => !first.has(route))
  const nested = await checkAll(
    tabs,
    base,
    second.map(([, href]) => href),
  )

  const seen = new Set([...first.keys(), ...second.map(([route]) => route)])
  const missed = routes.filter((r) => r.hasParams && !seen.has(r.path)).map((r) => r.path)
  return report([...guest, ...pages, ...details, ...nested], missed)
}

// Gerçek API'ye geçilmiş projede de örnek verilerle çalışır
process.env.VITE_USE_MOCKS = 'true'
const server = await createServer({
  // Açık duran geliştirme sunucusunun önbelleğine dokunmaz
  cacheDir: 'node_modules/.vite-check',
  logLevel: 'silent',
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let browser
try {
  await server.listen()
  const { port } = server.httpServer.address()
  browser = await launchBrowser()
  process.exitCode = (await run(`http://127.0.0.1:${port}`, browser)) ? 0 : 1
} catch (error) {
  console.error(`Kontrol yapılamadı: ${error.message}`)
  process.exitCode = 1
} finally {
  await browser?.close()
  await server.close()
}
