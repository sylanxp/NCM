// 客户端（Electron asar 内）换皮驱动。
// 单一真源：branding/<brand>.json 的 product / client 段。build-client.mjs 与 apply-branding.mjs 共用本模块。
//
// 设计约束（踩过的坑）：
//  - 只替换「独立单词 TMS」，靠前后瞻断言保护 TMS_XXX 这类标识符（TMS_MARKERS / TMS_IPV6 / TMS_DIR / TMS_RANGE / TMS_SP_ERR）。
//  - 小写 tms（IPC 通道 'tms:provision'、window.api.tms、kind:'tms'）一律不动 —— 动了就断。
//  - main.cjs / tray.cjs 的标题走 branding.gen.cjs，不在这里做盲替换。
import fs from 'node:fs'
import path from 'node:path'

export const CLIENT_FILES = {
  gen: 'electron/branding.gen.cjs',
  main: 'electron/main.cjs',
  tray: 'electron/tray.cjs',
  pkg: 'package.json',
  rendererDir: 'renderer/dist/assets',
}

const STANDALONE_TMS = /(?<![A-Za-z0-9_])TMS(?![A-Za-z0-9_])/g

function readText(p) { return fs.readFileSync(p, 'utf8') }
function writeText(p, s) { fs.writeFileSync(p, s) }

// 断言原文恰好出现一次；已替换则返回 false（幂等）
function replaceOnce(text, from, to, label, log) {
  if (text.includes(to)) { log(`SKIP  ${label}（已是目标值）`); return text }
  const n = text.split(from).length - 1
  if (n !== 1) throw new Error(`${label}: 原文命中 ${n} 次，期望 1 次`)
  log(`OK    ${label}`)
  return text.replace(from, to)
}

export function resolveBrand(brandJson) {
  const p = brandJson.product || {}
  const c = brandJson.client || {}
  const name = p.name
  if (!name) throw new Error('branding JSON 缺 product.name')
  return {
    productName: name,
    shortName: p.shortName || name,
    windowTitle: c.windowTitle || `${name} 节点指挥舱`,
    description: c.description || `${name} 客户端`,
    company: (p.company && !/^\{\{.*\}\}$/.test(p.company)) ? p.company : name,
    exeName: c.exeName || `${name}.exe`,
    taskbarId: c.taskbarId || '',
  }
}

export function applyClientBrand(appDir, brandJson, log = console.log) {
  const B = resolveBrand(brandJson)
  const stats = { gen: 0, main: 0, tray: 0, pkg: 0, renderer: 0, cjs: 0, files: 0 }

  // 1) 生成运行时品牌模块（打包后 asar 内可 require，等价于「运行时读 ncm.json」）
  const genPath = path.join(appDir, CLIENT_FILES.gen)
  writeText(genPath, [
    '// 由 tools/client/brand.mjs 生成，勿手改。源：branding/*.json',
    "'use strict'",
    `module.exports = ${JSON.stringify(B, null, 2)}`,
    '',
  ].join('\n'))
  stats.gen = 1
  log(`OK    branding.gen.cjs（productName=${B.productName} windowTitle=${B.windowTitle}）`)

  // 2) main.cjs：窗口标题读 BRAND
  const mainPath = path.join(appDir, CLIENT_FILES.main)
  let main = readText(mainPath)
  if (!main.includes("require('./branding.gen.cjs')")) {
    const anchor = "const path = require('node:path')"
    if (!main.includes(anchor)) throw new Error('main.cjs: 找不到注入锚点')
    main = main.replace(anchor, `${anchor}\nconst BRAND = require('./branding.gen.cjs')`)
    log('OK    main.cjs 注入 BRAND')
  }
  main = replaceOnce(main, "    title: 'TMS 节点指挥舱',", '    title: BRAND.windowTitle,', 'main.cjs 窗口标题 -> BRAND.windowTitle', log)
  writeText(mainPath, main)
  stats.main = 1

  // 3) tray.cjs：tooltip + 两处气泡标题
  const trayPath = path.join(appDir, CLIENT_FILES.tray)
  let tray = readText(trayPath)
  if (!tray.includes("require('./branding.gen.cjs')")) {
    const anchor = "const fs = require('node:fs')"
    if (!tray.includes(anchor)) throw new Error('tray.cjs: 找不到注入锚点')
    tray = tray.replace(anchor, `${anchor}\nconst BRAND = require('./branding.gen.cjs')`)
    log('OK    tray.cjs 注入 BRAND')
  }
  tray = replaceOnce(tray,
    'tray.setToolTip(`TMS 节点指挥舱 v${require(\'electron\').app.getVersion()}`)',
    'tray.setToolTip(`${BRAND.windowTitle} v${require(\'electron\').app.getVersion()}`)',
    'tray.cjs tooltip -> BRAND.windowTitle', log)
  tray = replaceOnce(tray,
    "macNotify('TMS 节点指挥舱还在后台运行'",
    "macNotify(BRAND.windowTitle + '还在后台运行'",
    'tray.cjs macOS 气泡标题', log)
  tray = replaceOnce(tray,
    "title: 'TMS 节点指挥舱还在后台运行',",
    "title: BRAND.windowTitle + '还在后台运行',",
    'tray.cjs Windows 气泡标题', log)
  writeText(trayPath, tray)
  stats.tray = 1

  // 4) package.json description
  const pkgPath = path.join(appDir, CLIENT_FILES.pkg)
  let pkg = readText(pkgPath)
  const pkgObj = JSON.parse(pkg)
  const before = pkgObj.description || ''
  pkgObj.description = before.replace(STANDALONE_TMS, B.productName)
  if (pkgObj.description !== before) { stats.pkg = 1; log('OK    package.json description') }
  writeText(pkgPath, JSON.stringify(pkgObj, null, 2) + '\n')

  // 5) renderer bundle：独立 TMS -> 产品名
  //    注意 <title> 在 index.html 里，Electron 加载页面后它会覆盖 BrowserWindow 的 title —— 必须一起改，否则窗口标题仍是旧品牌。
  const rDir = path.join(appDir, CLIENT_FILES.rendererDir)
  if (fs.existsSync(rDir)) {
    for (const f of fs.readdirSync(rDir)) {
      if (!f.endsWith('.js')) continue
      const fp = path.join(rDir, f)
      const t = readText(fp)
      const hits = (t.match(STANDALONE_TMS) || []).length
      if (!hits) continue
      writeText(fp, t.replace(STANDALONE_TMS, B.productName))
      stats.renderer += hits
      stats.files++
      log(`OK    renderer/${f}：${hits} 处 TMS -> ${B.productName}`)
    }
  }
  const htmlPath = path.join(appDir, 'renderer/dist/index.html')
  if (fs.existsSync(htmlPath)) {
    let h = readText(htmlPath)
    const m = h.match(/<title>([^<]*)<\/title>/)
    if (!m) throw new Error('renderer/dist/index.html: 找不到 <title>')
    if (m[1] !== B.windowTitle) {
      h = h.replace(m[0], `<title>${B.windowTitle}</title>`)
      writeText(htmlPath, h)
      stats.files++
      log(`OK    renderer/dist/index.html <title>：${m[1]} -> ${B.windowTitle}`)
    } else {
      log('SKIP  renderer/dist/index.html <title>（已是目标值）')
    }
  }

  // 6) 其余主进程 .cjs / 辅助窗口 .js：独立 TMS -> 产品名
  //    main.cjs / tray.cjs 的标题已上一步改成 BRAND，这里只剩注释里的 TMS，一并清掉（grep 必须为 0）。
  const skip = new Set([genPath])
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name)
      const st = fs.statSync(p)
      if (st.isDirectory()) { walk(p); continue }
      if (!/\.(cjs|js)$/.test(name) || skip.has(p)) continue
      const t = readText(p)
      const hits = (t.match(STANDALONE_TMS) || []).length
      if (!hits) continue
      writeText(p, t.replace(STANDALONE_TMS, B.productName))
      stats.cjs += hits
      stats.files++
    }
  }
  walk(path.join(appDir, 'electron'))
  log(`OK    主进程 .cjs / 辅助 .js：${stats.cjs} 处独立 TMS -> ${B.productName}`)

  // 7) 跨端契约修补：面板脚本已把 TMS_IPV6 / TMS_DIR 改成 NCM_*，客户端必须跟着改
  const contract = [
    ['electron/ssh/deployer.cjs', "' TMS_IPV6=1'", "' NCM_IPV6=1'", 'deployer 传面板的 IPv6 开关'],
    ['electron/tms/panelMig/scripts.cjs', '^TMS_DIR=', '^NCM_DIR=', 'panelMig 读面板安装目录变量'],
  ]
  for (const [rel, from, to, label] of contract) {
    const p = path.join(appDir, rel)
    if (!fs.existsSync(p)) { throw new Error(`${rel} 不存在`); }
    let t = readText(p)
    if (t.includes(to)) { log(`SKIP  ${label}（已改）`); continue }
    const n = t.split(from).length - 1
    if (n < 1) throw new Error(`${label}: 原文未命中（${rel} 里没有 ${from}）`)
    writeText(p, t.split(from).join(to))
    log(`OK    ${label}（${n} 处）`)
  }

  const left = countResidualTms(appDir)
  return { ...stats, residual: left }
}

// 统计残留：独立大写 TMS（应 0）+ 保留的 TMS_ 标识符（应 >0，属受保护）
export function countResidualTms(appDir) {
  let standalone = 0
  let protectedIds = 0
  const files = []
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name)
      const st = fs.statSync(p)
      if (st.isDirectory()) { walk(p); continue }
      if (!/\.(cjs|js|json)$/.test(name)) continue
      const t = readText(p)
      const s = (t.match(STANDALONE_TMS) || []).length
      const pid = (t.match(/\bTMS_[A-Z0-9_]+/g) || []).length
      if (s || pid) files.push({ rel: path.relative(appDir, p).replace(/\\/g, '/'), standalone: s, protectedIds: pid })
      standalone += s
      protectedIds += pid
    }
  }
  walk(appDir)
  return { standalone, protectedIds, files }
}
