// NCM 客户端可复现构建：从原版 app.asar.orig 一把重放 A 阶段，重建出与部署件同哈希的 app.asar，
// 并对 TMS.exe 做 fuse 翻转 + 改名，最后组装绿色版 zip。
//
// 用法：
//   node tools/build-client.mjs \
//     --orig <app.asar.orig>            # 原版 0.1.89 asar
//     --unpacked <app.asar.unpacked>    # unpacked 目录（pagent.exe 所在）
//     --orig-expect <sha256>            # 原版哈希门禁（09483697…）
//     --expect <sha256>                 # 重建目标哈希门禁（EC0D2D94…）
//     --exe <TMS.exe>                   # 原版 exe（做 fuse 翻转 + 改名）
//     --exe-name NCM.exe                # 输出 exe 名
//     --fuse-offset 0x952EB16           # 可选：断言 fuse[4] 翻转字节的文件偏移
//     --template <portable 目录>         # 可选：绿色版模板（解压后的完整目录）
//     --version 0.1.89-ncm.1            # zip 版本号
//     --out <输出目录>                   # 产物输出目录
//     --workdir <临时目录>               # 默认系统临时目录
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { extractAsar, packAsar } from './client/asar.mjs'
import { applyPatches } from './client/patch.mjs'
import { flipFuse, locateFuse } from './client/fuse.mjs'
import { applyClientBrand, countResidualTms, resolveBrand } from './client/brand.mjs'

function sha256Of(p) { return createHash('sha256').update(fs.readFileSync(p)).digest('hex') }

function arg(name, def) {
  const i = process.argv.indexOf(name)
  return i > 0 ? process.argv[i + 1] : def
}
function has(name) { return process.argv.includes(name) }

const orig = arg('--orig', null)
const unpacked = arg('--unpacked', null)
const origExpect = arg('--orig-expect', null)
const expect = arg('--expect', null)
const exe = arg('--exe', null)
const exeName = arg('--exe-name', 'NCM.exe')
const fuseOffsetRaw = arg('--fuse-offset', null)
const template = arg('--template', null)
const version = arg('--version', null)
const brandPath = arg('--brand', null)
const rcedit = arg('--rcedit', null)
const cdpVerify = has('--cdp-verify')
const outDir = path.resolve(arg('--out', process.cwd()))
const workDir = path.resolve(arg('--workdir', path.join(os.tmpdir(), `ncm-build-${process.pid}-${Date.now()}`)))

const fail = (msg) => { console.error(`::error::${msg}`); process.exit(1) }

if (!orig || !fs.existsSync(orig)) fail(`--orig 缺失或不存在：${orig}`)
if (!expect) fail('--expect 缺失（重建目标哈希门禁必填）')
if (!unpacked || !fs.existsSync(unpacked)) fail(`--unpacked 缺失或不存在：${unpacked}`)

fs.mkdirSync(workDir, { recursive: true })
fs.mkdirSync(outDir, { recursive: true })
console.log(`workdir = ${workDir}`)
console.log(`outdir  = ${outDir}`)

// 1) 原版哈希门禁
const origHash = sha256Of(orig)
console.log(`orig    = ${orig}`)
console.log(`orig sha256 = ${origHash}`)
if (origExpect) {
  if (origHash.toLowerCase() !== origExpect.toLowerCase()) fail(`原版哈希门禁失败：期望 ${origExpect}，实际 ${origHash}`)
  console.log('原版哈希门禁通过')
} else {
  console.log('::warning::未给 --orig-expect，跳过原版哈希门禁')
}

// 2) 解包
const appDir = path.join(workDir, 'app')
fs.mkdirSync(appDir, { recursive: true })
extractAsar(orig, appDir)

// 3) 打 10 处补丁（P1–P10）
const { fail: patchFail } = applyPatches(appDir)
if (patchFail) fail('补丁未全部就位，终止')

// 3b) 客户端换皮（P1–P10 之后，pack 之前）
let brandInfo = null
if (brandPath) {
  if (!fs.existsSync(brandPath)) fail(`--brand 不存在：${brandPath}`)
  const brandJson = JSON.parse(fs.readFileSync(brandPath, 'utf8'))
  console.log(`=== 换皮：${brandPath}`)
  brandInfo = applyClientBrand(appDir, brandJson)
  console.log(`换皮统计：renderer=${brandInfo.renderer} cjs=${brandInfo.cjs} 文件=${brandInfo.files}`)
  const r = brandInfo.residual
  console.log(`残留独立 TMS = ${r.standalone}；受保护 TMS_* 标识符 = ${r.protectedIds}`)
  if (r.files.length) {
    for (const f of r.files) console.log(`  ${f.rel}  standalone=${f.standalone} ids=${f.protectedIds}`)
  }
  if (r.standalone !== 0) fail(`换皮后仍有 ${r.standalone} 处独立 TMS 文案，终止`)
} else {
  console.log('::warning::未给 --brand，跳过客户端换皮（产物仍是 TMS 品牌）')
}

// 3c) 可选：注入 CDP 调试开关（只给 B3 验证用，不带此参数不进包）
if (cdpVerify) {
  const mainPath = path.join(appDir, 'electron/main.cjs')
  let m = fs.readFileSync(mainPath, 'utf8')
  const marker = "// [CDP-VERIFY] 带 --cdp-verify 启动才开 9222（仅验证包）\nif (process.argv.includes('--cdp-verify')) app.commandLine.appendSwitch('remote-debugging-port', '9222')\n"
  if (!m.includes('[CDP-VERIFY]')) {
    m = m.replace('let mainWindow = null', marker + 'let mainWindow = null')
    fs.writeFileSync(mainPath, m)
    console.log('OK    注入 CDP 开关（--cdp-verify）')
  }
}

// 4) 重打包
const packedAsar = path.join(workDir, 'app.asar')
packAsar(appDir, packedAsar, unpacked)

// 5) 门禁：重建产物哈希必须等于部署件
const builtHash = sha256Of(packedAsar)
console.log(`built  sha256 = ${builtHash}`)
console.log(`expect sha256 = ${expect}`)
const noGate = has('--no-gate')
const gateReason = arg('--reason', '')
if (noGate) {
  if (!gateReason) fail('--no-gate 必须同时给 --reason（说明为什么这次不套发布门禁）')
  console.log(`::warning::本次跳过发布门禁（--no-gate）：${gateReason}`)
  console.log(`::warning::产物只用于验证，不得作为发布件。实际哈希 ${builtHash}`)
} else if (builtHash.toLowerCase() !== expect.toLowerCase()) {
  fail(`重建门禁失败：期望 ${expect}，实际 ${builtHash}。脚本/补丁与 A 阶段不一致，终止，不用错误产物继续。`)
} else {
  console.log('::notice::重建门禁通过：app.asar 与部署件哈希一致')
}

// 6) exe fuse 翻转 + 改名
let builtExe = null
if (exe) {
  if (!fs.existsSync(exe)) fail(`--exe 不存在：${exe}`)
  const buf = fs.readFileSync(exe)
  const loc = locateFuse(buf)
  const flipAt = loc.base + 4 // fuse[4] = EnableEmbeddedAsarIntegrityValidation
  if (fuseOffsetRaw) {
    const want = parseInt(fuseOffsetRaw, 16)
    if (want !== flipAt) fail(`--fuse-offset 断言失败：期望 0x${want.toString(16)}，实际 fuse[4] 在 0x${flipAt.toString(16)}`)
  }
  const r = flipFuse(buf, 4)
  builtExe = path.join(workDir, exeName)
  fs.writeFileSync(builtExe, buf)
  console.log(`fuse[4] 翻转${r.changed ? '' : '（已是 0，跳过）'} @ 0x${flipAt.toString(16)}，states 现为 "${r.states}"`)
  console.log(`exe -> ${builtExe}（${buf.length} bytes）`)

  // exe 版本资源（ProductName / FileDescription / CompanyName / OriginalFilename / 图标）
  if (rcedit) {
    if (!fs.existsSync(rcedit)) fail(`--rcedit 不存在：${rcedit}`)
    if (!brandPath) fail('--rcedit 需要 --brand（品牌值来源）')
    const B = resolveBrand(JSON.parse(fs.readFileSync(brandPath, 'utf8')))
    const iconCandidates = [
      path.join(path.dirname(brandPath), 'assets', 'icon.ico'),
      path.join(path.dirname(brandPath), '..', 'branding', 'assets', 'icon.ico'),
    ]
    const icon = iconCandidates.find((p) => fs.existsSync(p))
    // rcedit v2 只有 --set-version-string <key> <value>，四个字段都走它
    const args = [
      builtExe,
      '--set-version-string', 'ProductName', B.productName,
      '--set-version-string', 'FileDescription', B.description,
      '--set-version-string', 'CompanyName', B.company,
      '--set-version-string', 'OriginalFilename', exeName,
      '--set-version-string', 'InternalName', B.productName,
    ]
    if (icon) args.push('--set-icon', icon)
    try {
      execFileSync(rcedit, args, { stdio: 'pipe' })
      console.log(`rcedit ok：ProductName=${B.productName} CompanyName=${B.company} OriginalFilename=${exeName}`)
      console.log(`图标：${icon ? icon : '未提供（branding/assets/icon.ico 缺失，保留原图标）'}`)
      if (!icon) console.log('::warning::branding/assets/icon.ico 缺失，exe 图标仍是原版')
    } catch (e) {
      fail(`rcedit 失败：${String(e.stderr || e.message).slice(0, 400)}`)
    }
  } else {
    console.log('::warning::未给 --rcedit，exe 版本资源保持原样（ProductName 仍为 TMS）')
  }
}

// 7) 组装绿色版 zip（可选：需 --template 与 --version）
let zipOut = null
if (template && version) {
  if (!fs.existsSync(template)) fail(`--template 不存在：${template}`)
  if (!builtExe) fail('组装 zip 需要 --exe（fuse 翻转后的 NCM.exe）')
  const top = `NCM-${version}-portable`
  const stage = path.join(workDir, 'stage', top)
  fs.mkdirSync(path.dirname(stage), { recursive: true })
  fs.cpSync(template, stage, { recursive: true })
  // 覆盖：打补丁后的 asar
  const resAsar = path.join(stage, 'resources', 'app.asar')
  if (!fs.existsSync(resAsar)) fail(`模板缺 resources/app.asar：${resAsar}`)
  fs.copyFileSync(packedAsar, resAsar)
  // 覆盖：fuse 翻转后的 NCM.exe，并删掉 TMS.exe
  const tmsExe = path.join(stage, 'TMS.exe')
  if (!fs.existsSync(tmsExe)) fail(`模板缺 TMS.exe：${tmsExe}`)
  fs.rmSync(tmsExe)
  fs.copyFileSync(builtExe, path.join(stage, exeName))
  // 打包
  zipOut = path.join(outDir, `${top}-win-x64.zip`)
  if (fs.existsSync(zipOut)) fs.rmSync(zipOut)
  const ps = `Compress-Archive -LiteralPath '${path.join(workDir, 'stage', top).replace(/'/g, "''")}' -DestinationPath '${zipOut.replace(/'/g, "''")}' -Force`
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], { stdio: 'pipe' })
  console.log(`zip  -> ${zipOut}（${fs.statSync(zipOut).size} bytes）`)
  const zipHash = sha256Of(zipOut)
  const sums = `${zipHash}  ${path.basename(zipOut)}\n`
  fs.writeFileSync(path.join(outDir, 'SHA256SUMS.txt'), sums, 'ascii')
  console.log(`sums -> SHA256SUMS.txt（${zipHash}）`)
}

// 8) 产物归档到 --out
const finalAsar = path.join(outDir, 'app.asar.patched')
fs.copyFileSync(packedAsar, finalAsar)
if (builtExe) fs.copyFileSync(builtExe, path.join(outDir, exeName))
console.log('=== 产物 ===')
console.log(`app.asar.patched  ${finalAsar}  ${builtHash}`)
if (builtExe) console.log(`${exeName.padEnd(17)} ${path.join(outDir, exeName)}`)
if (zipOut) console.log(`zip               ${zipOut}`)
console.log('::notice::B2 构建完成')
