import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const START_TIMEOUT_MS = 20_000
const CLOSE_TIMEOUT_MS = 5_000

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Bilgisayarda kurulu Chrome ya da Edge; başka yerdeyse CHROME_PATH ile verilir. */
function findBrowser() {
  const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA } = process.env
  if (CHROME_PATH) {
    if (!existsSync(CHROME_PATH)) throw new Error(`CHROME_PATH bulunamadı: ${CHROME_PATH}`)
    return CHROME_PATH
  }
  const chrome = 'Google/Chrome/Application/chrome.exe'
  const edge = 'Microsoft/Edge/Application/msedge.exe'
  const windowsRoots = [PROGRAMFILES, process.env['PROGRAMFILES(X86)'], LOCALAPPDATA]
  const found = [
    ...[chrome, edge].flatMap((app) => windowsRoots.filter(Boolean).map((root) => join(root, app))),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
  ].find((path) => existsSync(path))
  if (!found) throw new Error('Chrome ya da Edge bulunamadı. Yolunu CHROME_PATH ile verin.')
  return found
}

/** DevTools bağlantısı: komut gönderir, olayları dinleyiciye iletir. */
async function connect(url, onEvent = () => {}) {
  const socket = new WebSocket(url)
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(new Error('Tarayıcıya bağlanılamadı'))
  })
  const pending = new Map()
  let lastId = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (!message.id) return onEvent(message)
    const { resolve, reject } = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) reject(new Error(message.error.message))
    else resolve(message.result)
  }
  socket.onclose = () => {
    for (const { reject } of pending.values()) reject(new Error('Tarayıcı bağlantısı kapandı'))
    pending.clear()
  }
  return (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId
      pending.set(id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
}

const textOf = (arg) => String(arg.value ?? arg.description ?? '')

/** Sekmedeki uyarı ve hataları metne çevirir. */
function problemOf({ method, params }) {
  if (method === 'Runtime.exceptionThrown') {
    const { exception, text } = params.exceptionDetails
    return exception?.description ?? text
  }
  if (method === 'Runtime.consoleAPICalled' && ['warning', 'error'].includes(params.type)) {
    return params.args.map(textOf).join(' ')
  }
  return null
}

async function openTab(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  const { webSocketDebuggerUrl } = await response.json()
  let problems = []
  const send = await connect(webSocketDebuggerUrl, (event) => {
    const problem = problemOf(event)
    if (problem) problems = [...problems, problem]
  })
  await send('Runtime.enable')
  await send('Page.enable')
  // Arka plandaki sekme de öndeymiş gibi çizilsin
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })

  return {
    goto: (url) => send('Page.navigate', { url }),
    /** İfadeyi sayfada çalıştırır; sayfa o an yenileniyorsa `undefined` döner. */
    async evaluate(expression) {
      try {
        const { result, exceptionDetails } = await send('Runtime.evaluate', {
          expression,
          awaitPromise: true,
          returnByValue: true,
        })
        return exceptionDetails ? undefined : result.value
      } catch {
        return undefined
      }
    },
    /** Son çağrıdan beri biriken hataları verir ve listeyi boşaltır. */
    takeProblems() {
      const taken = problems
      problems = []
      return taken
    },
  }
}

export async function launchBrowser() {
  if (typeof WebSocket === 'undefined') throw new Error('Node.js 22 ya da üstü gerekir')
  const profile = mkdtempSync(join(tmpdir(), 'check-pages-'))
  const child = spawn(
    findBrowser(),
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      ...(process.env.CI ? ['--no-sandbox'] : []),
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  const exited = new Promise((resolve) => {
    child.once('exit', resolve)
    child.once('error', resolve)
  })

  async function close(send) {
    await send?.('Browser.close').catch(() => {})
    await Promise.race([exited, wait(CLOSE_TIMEOUT_MS)])
    child.kill()
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    } catch {
      console.warn(`Geçici klasör silinemedi: ${profile}`)
    }
  }

  // Tarayıcı seçtiği bağlantı noktasını bu dosyaya yazar
  const portFile = join(profile, 'DevToolsActivePort')
  const deadline = Date.now() + START_TIMEOUT_MS
  while (Date.now() < deadline) {
    const [port, path] = existsSync(portFile) ? readFileSync(portFile, 'utf8').split('\n') : []
    if (path) {
      const send = await connect(`ws://127.0.0.1:${port}${path.trim()}`)
      return { newTab: () => openTab(port), close: () => close(send) }
    }
    await wait(100)
  }
  await close()
  throw new Error('Tarayıcı açılamadı')
}
