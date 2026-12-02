// TMS 客户端补丁器：对解包后的 app.asar 目录做全部授权/更新器改动（幂等，可重放，CRLF 安全）。
// 与 A 阶段 patch_all.cjs 完全一致（10 处），保证重建产物字节相同。
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

// [文件, 说明, 幂等标记, 原文(LF), 新文(LF)]  —— 原文必须恰好出现一次
export const EDITS = [
  ['electron/paywall/intl.cjs', 'P1a gateOn() 常闭', 'return false // [PATCH-1]',
    '  async function gateOn() {\n    if (forced) return true',
    '  async function gateOn() {\n    return false // [PATCH-1] 收费门强制常闭：state()/compute() 直接返回 {gate:false}，不拉配置、不验票\n    if (forced) return true'],
  ['electron/paywall/intl.cjs', 'P1b stickyOn() 常假', 'const stickyOn = () => false',
    '  const stickyOn = () => forced || !!getSticky()',
    '  // [PATCH-2] 托盘/连节点这类同步入口一律视为「没开收费」，连云端配置都不拉\n  const stickyOn = () => false'],
  ['electron/ipc.cjs', 'P2 requirePaid() 常假', 'requirePaid = async () => false',
    '  const requirePaid = async () => { try { const c = await remoteConfig.getConfig(); return !!(c && c.auth && c.auth.requirePaid) } catch { return false } }',
    '  const requirePaid = async () => false // [PATCH-3] 云端 auth.requirePaid 开关失效：authorizedOf() 永远走「登录即用」分支'],
  ['electron/updater.cjs', 'U1 autoDownload 关', '[PATCH-4]',
    '  autoUpdater.autoDownload = true            // 有新版自动下载',
    '  autoUpdater.autoDownload = false           // [PATCH-4] 不自动下载'],
  ['electron/updater.cjs', 'U2 autoInstallOnAppQuit 关', '[PATCH-5]',
    '  autoUpdater.autoInstallOnAppQuit = true    // 用户不点"立即重启"时,退出应用时自动装',
    '  autoUpdater.autoInstallOnAppQuit = false   // [PATCH-5] 退出时不静默安装'],
  ['electron/updater.cjs', 'U3 启动 5 秒检查停', '[PATCH-6]',
    '  setTimeout(() => { autoUpdater.checkForUpdates().catch(() => {}) }, 5000)',
    '  // [PATCH-6] 启动自动检查已停（避免退出时静默装安装版覆盖 app.asar）'],
  ['electron/updater.cjs', 'U4 30 分钟检查停', '[PATCH-7]',
    '  setInterval(() => { autoUpdater.checkForUpdates().catch(() => {}) }, 30 * 60 * 1000)',
    '  // [PATCH-7] 定时自动检查已停'],
  ['electron/portable-updater.cjs', 'U5 免安装版自动检查停', '[PATCH-8]',
    'function setupPortableUpdater() {\n  scheduleAutoCheck()',
    'function setupPortableUpdater() {\n  // [PATCH-8] 自动检查/弹「有新版」已停（原为 +10s、每 30 分钟、每次窗口聚焦各查一次）'],
  ['electron/portable-updater.cjs', 'U6 原地覆盖安装入口停', '[PATCH-9]',
    "  ipcMain.handle('update:portableInstall', () => {\n    if (!pendingScript) return { ok: false, error: '没有待安装的更新' }",
    "  ipcMain.handle('update:portableInstall', () => {\n    return { ok: false, error: '本版本已停用自动更新' } // [PATCH-9] 不再拉 zip / 不再由 .bat 覆盖 TMS.exe + app.asar\n    if (!pendingScript) return { ok: false, error: '没有待安装的更新' }"],
  ['electron/portable-updater.cjs', 'U7 手动检查/下载入口停', '[PATCH-10]',
    "  ipcMain.handle('update:portableRun', async () => {\n    if (!app.isPackaged) return { ok: false, error: '开发模式不检查更新(打包后生效)' }",
    "  ipcMain.handle('update:portableRun', async () => {\n    return { ok: false, error: '本版本已停用自动更新' } // [PATCH-10] 不再检查/下载 -portable.zip\n    if (!app.isPackaged) return { ok: false, error: '开发模式不检查更新(打包后生效)' }"],
]

export function applyPatches(dir, log = console.log) {
  let fail = 0
  const touched = new Set()
  for (const [rel, name, mark, from, to] of EDITS) {
    const p = path.join(dir, rel)
    let raw
    try { raw = fs.readFileSync(p, 'utf8') } catch (e) { log(`MISS  ${name}  (${rel}: ${e.code})`); fail++; continue }
    const crlf = raw.includes('\r\n')
    const t = crlf ? raw.replace(/\r\n/g, '\n') : raw
    if (t.includes(mark)) { log(`SKIP  ${name}  (已是补丁后)`); continue }
    const n = t.split(from).length - 1
    if (n !== 1) { log(`FAIL  ${name}  (原文命中 ${n} 次，期望 1 次)  ${rel}`); fail++; continue }
    const out = t.replace(from, to)
    fs.writeFileSync(p, crlf ? out.replace(/\n/g, '\r\n') : out)
    touched.add(p)
    log(`OK    ${name}  -> ${rel}`)
  }
  for (const p of touched) {
    try { execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' }); log(`CHECK ok  ${path.basename(p)}`) }
    catch (e) { log(`CHECK FAIL ${p}\n${String(e.stderr || e.message)}`); fail++ }
  }
  log(fail ? `\n${fail} 处未就位` : '\n全部补丁就位')
  return { fail, touched: touched.size }
}
