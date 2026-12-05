#!/usr/bin/env node
'use strict'
// 换皮执行器 v2：读 branding/<brand>.json，把品牌字串 / 命令名 / 安装目录 / 环境变量前缀 / 图片 落到全仓。
//
// 用法:
//   node tools/apply-branding.mjs --config branding/ncm.json            # 预览（默认不写盘）
//   node tools/apply-branding.mjs --config branding/ncm.json --write    # 真写
//
// 只换：显示名、命令名、安装目录、环境变量前缀、镜像名、站点/仓库地址、默认账号、主题（可选）、图片。
// 不动：API 路径、JSON 字段、Authorization 裸 token、端口语义、per-user exp_time/flow/num 字段。
// 占位未填（值里还带 {{...}}）的一律跳过并报「未替换」，不会把模板串写进代码。
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

// 用 fileURLToPath 而不是 new URL(...).pathname：后者是百分号编码的，
// 路径含空格(AI Tools)或中文(逆向)时所有 fs.existsSync 都会失败 —— 表现就是「0 处、静默匹配不到」。
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WRITE = process.argv.includes('--write')
const cfgIdx = process.argv.indexOf('--config')
const cfgPath = cfgIdx > 0 ? process.argv[cfgIdx + 1] : path.join(ROOT, 'branding', 'branding.json')
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'))
const P = cfg.product || {}
const I = cfg.install || {}

const isPlaceholder = (v) => typeof v !== 'string' || /^\{\{.*\}\}$/.test(v.trim())

// ── 白名单（其余文件一律不碰）──────────────────────────────────────────
const TEXT_FILES = [
  'vite-frontend/index.html',
  'vite-frontend/src/config/site.ts',
  'vite-frontend/src/config/skins.ts',
  'vite-frontend/src/styles/themes.css',
  'vite-frontend/src/components/client-recommend-banner.tsx',
  'vite-frontend/src/components/node-monitor.tsx',
  'vite-frontend/src/layouts/admin.tsx',
  'vite-frontend/src/pages/index.tsx',
  'vite-frontend/src/pages/profile.tsx',
  'vite-frontend/src/pages/config.tsx',
  'vite-frontend/src/pages/dashboard.tsx',
  'README.md',
  'panel_install.sh',
  'ncm-hybrid.sh',
  'install.sh',
  'docker-compose-v4.yml',
  'docker-compose-v6.yml',
  'docker-compose-hybrid.yml',
  'gost.sql',
  'hybrid-schema-v1.sql',
  'hybrid-schema-v2.sql',
  'hybrid-schema-v3.sql',
  'docs/反向代理.md',
  '.github/workflows/release-gost.yml',
  '.github/workflows/docker-build.yml',
]

// ── 替换规则（顺序敏感）────────────────────────────────────────────────
const RULES = []
const add = (name, find, to) => { if (to !== undefined && !isPlaceholder(to)) RULES.push({ name, find, to }) }
const skip = []

// 1) 安装目录（必须在裸 ncm 之前）
if (I.dir && I.dir !== '/opt/ncm') add('安装目录', '/opt/ncm', I.dir)
// 1b) 内部标识符 ncm_xxx（卷名 / 函数名 / localStorage key）——必须整体一致，否则升级脚本找不到旧卷
if (I.command && I.command !== 'ncm') add('内部标识符', 'ncm_', I.command + '_')
// 2) 环境变量前缀（必须保持 ASCII；bash 不认中文变量名）
if (I.envPrefix && String(I.envPrefix).toUpperCase() !== 'NCM') {
  const p = String(I.envPrefix).toUpperCase()
  if (!/^[A-Z][A-Z0-9_]*$/.test(p)) throw new Error(`install.envPrefix 必须是 ASCII 大写标识符: ${p}`)
  add('环境变量前缀', 'NCM_', p + '_')
}
// 3) 镜像名
if (I.imageBackend && I.imageBackend !== 'ncm-backend') add('后端镜像名', 'ncm-backend', I.imageBackend)
if (I.imageFrontend && I.imageFrontend !== 'ncm-frontend') add('前端镜像名', 'ncm-frontend', I.imageFrontend)
// 4) 站点 / 仓库 / 下载地址（占位未填则跳过）
//    【必须排在产品名之前】仓库名 NCM 与产品名是同一个串：先换产品名会把 sylanxp/NCM 变成
//    sylanxp/<产品名>，仓库地址规则就再也匹配不到 —— 正是「静默不替换」。
//    下载页 URL 又包含仓库串，所以三者内部按「长的在前」排：下载页 -> 仓库 -> 站点。
if (P.siteHost && P.siteHost !== '3yuedaohang.com') add('站点域名', '3yuedaohang.com', P.siteHost)
if (P.clientDownloadUrl && P.clientDownloadUrl !== 'https://github.com/sylanxp/NCM/releases') {
  add('客户端下载页', 'https://github.com/sylanxp/NCM/releases', P.clientDownloadUrl)
}
if (P.repo && P.repo !== 'sylanxp/NCM') add('仓库地址', 'sylanxp/NCM', P.repo)
// 5) 命令名（裸 ncm，含 ncm-panel.sh / ncm_caddy_data / ncm update 这类）
if (I.command && I.command !== 'ncm') add('命令名', /\bncm\b/g, I.command)
// 6) 产品显示名
if (P.name && P.name !== 'NCM') add('产品名', 'NCM', P.name)
if (isPlaceholder(P.siteHost)) skip.push('站点域名（SITE_DOMAIN 未填）')
if (isPlaceholder(P.repo)) skip.push('仓库地址（REPO 未填）')
if (isPlaceholder(P.clientDownloadUrl)) skip.push('客户端下载页（DOWNLOAD_URL 未填）')
if (isPlaceholder(P.company)) skip.push('公司名（COMPANY 未填）')
// 7) 主题（配置里没有 theme 键就整段跳过）
if (cfg.theme) {
  if (cfg.theme.skinName) add('皮肤文案', '三月空间', cfg.theme.skinName)
  add('皮肤色块', 'linear-gradient(135deg,#8a6bff,#5b8cff)', cfg.theme.swatch)
  add('背景色', '#05070e', cfg.theme.bg)
  add('主光斑', 'rgba(123, 92, 255, .26)', cfg.theme.glow1)
  add('副光斑', 'rgba(79, 139, 255, .20)', cfg.theme.glow2)
  add('主色', '--heroui-primary: 251.4 100% 68%', cfg.theme.primary ? `--heroui-primary: ${cfg.theme.primary}` : undefined)
}
// 8) 默认管理员（配置里没有 admin 键就整段跳过）
if (cfg.admin && cfg.admin.username) {
  add('默认账号', 'admin_user', cfg.admin.username)
} else {
  skip.push('默认管理员账号（admin 未配置，保持原值）')
}

// ── 收费门去除（只动展示与前端判断；不动 per-user 字段）─────────────────
// 结论：这个面板**没有**客户端授权门（授权在 studio.3yueshop.com，已由客户端 P1–P3 摘掉）。
// 面板里只有「用户/隧道到期」这类 per-user 配额提示与校验，属于业务字段的展示，不是会员墙；
// 按「不动 per-user exp_time/flow/num」的约束保持原样。真拦截在后端 R.err（见交付说明第五节），
// 改它需要重编译 Java 且会改变配额语义，留给你决策后再动。
const NO_GATE = []

// ── 执行 ───────────────────────────────────────────────────────────────
// 受保护的字符串：先换成哨兵，跑完规则再换回来（这些是线上地址的一部分，改名就断链）
// 旧版这里保护过 'tms-download'（博客下载页的路径片段）。该串已随下载页迁到 GitHub Releases 消失，
// 现在的 releases URL 需要参与「仓库地址」改名，不能整体保护，故留空但保留机制。
const PROTECT = []
const SENT = '__NCM_KEEP_'
let totalHits = 0
let touchedFiles = 0
const perFileSummary = []

for (const rel of TEXT_FILES) {
  const p = path.join(ROOT, rel)
  if (!fs.existsSync(p)) { perFileSummary.push(`SKIP  ${rel}（不存在）`); continue }
  const orig = fs.readFileSync(p, 'utf8')
  let text = orig
  const kept = []
  PROTECT.forEach((s, i) => {
    if (text.includes(s)) { kept.push([SENT + i + '__', s]); text = text.split(s).join(SENT + i + '__') }
  })
  const hits = []
  for (const r of RULES) {
    const isRe = r.find instanceof RegExp
    const before = text
    let idx = -1
    // 逐处记录行号
    if (!isRe) {
      while ((idx = text.indexOf(r.find, idx + 1)) !== -1) {
        hits.push({ line: text.slice(0, idx).split('\n').length, from: r.find, to: r.to, rule: r.name })
      }
      text = text.split(r.find).join(r.to)
    } else {
      const re = new RegExp(r.find.source, r.find.flags.includes('g') ? r.find.flags : r.find.flags + 'g')
      let m
      while ((m = re.exec(text)) !== null) {
        hits.push({ line: text.slice(0, m.index).split('\n').length, from: m[0], to: r.to, rule: r.name })
        if (m[0].length === 0) re.lastIndex++
      }
      text = text.replace(re, r.to)
    }
    if (text === before) { /* 没命中 */ }
  }
  if (cfg.features && cfg.features.paywall === false) {
    for (const [f, from, to] of NO_GATE) {
      if (f !== rel || !text.includes(from)) continue
      const idx = text.indexOf(from)
      hits.push({ line: text.slice(0, idx).split('\n').length, from: from.slice(0, 60) + '…', to: to.slice(0, 60) + '…', rule: '去收费门' })
      text = text.replace(from, to)
    }
  }
  for (const [tok, orig2] of kept) text = text.split(tok).join(orig2)
  if (text !== orig) {
    touchedFiles++
    totalHits += hits.length
    hits.sort((a, b) => a.line - b.line)
    const lines = [`\n${rel}  (${hits.length} 处)`]
    for (const h of hits) lines.push(`  L${String(h.line).padEnd(5)} ${h.from}  ->  ${h.to}`)
    perFileSummary.push(lines.join('\n'))
    if (WRITE) fs.writeFileSync(p, text)
  }
}

// ── gost.sql 默认管理员哈希（只有配置了 admin.password 才重算）──────────
if (cfg.admin && cfg.admin.password && cfg.admin.username) {
  const p = path.join(ROOT, 'gost.sql')
  const sql = fs.readFileSync(p, 'utf8')
  const md5 = crypto.createHash('md5').update(cfg.admin.password).digest('hex')
  const re = /\(1, '[^']*', '[0-9a-f]{32}', 0,/g
  const m = sql.match(re)
  if (m && m[0] !== `(1, '${cfg.admin.username}', '${md5}', 0,`) {
    perFileSummary.push(`\ngost.sql 默认管理员\n  ${m[0]}  ->  (1, '${cfg.admin.username}', '${md5}', 0,`)
    if (WRITE) fs.writeFileSync(p, sql.replace(re, `(1, '${cfg.admin.username}', '${md5}', 0,`))
    totalHits++
  }
}

// ── 图片 ───────────────────────────────────────────────────────────────
for (const [key, src] of Object.entries(cfg.assets || {})) {
  const dst = (cfg.targets || {})[key]
  if (!dst) continue
  const s = path.join(ROOT, src)
  if (!fs.existsSync(s)) { perFileSummary.push(`ASSET ${key}: 缺 ${src}（跳过，保留原图）`); continue }
  perFileSummary.push(`ASSET ${key}: ${src} -> ${dst}`)
  if (WRITE) fs.copyFileSync(s, path.join(ROOT, dst))
}

console.log(perFileSummary.join('\n') || '(无改动)')
if (skip.length) console.log('\n跳过（占位未填/未配置）：\n  ' + skip.join('\n  '))
console.log(`\n${WRITE ? '已写入' : '预览（未写盘，加 --write 生效）'}：${touchedFiles} 个文件 / ${totalHits} 处`)

// ── 客户端落点（Electron asar 内）────────────────────────────────────
// 白名单不止上面的源码文件：客户端品牌落在 app.asar 内，必须先解包再由同一个驱动处理。
//   node tools/apply-branding.mjs --config branding/ncm.json --client-app <解包目录>
// 驱动实现在 tools/client/brand.mjs（与 build-client.mjs 共用，避免两套规则漂移）。
// 覆盖的落点：electron/branding.gen.cjs（生成）、main.cjs 窗口标题、tray.cjs tooltip/气泡、
//            package.json description、renderer/dist/index.html <title>、
//            renderer/dist/assets/*.js、electron/**/*.cjs、electron/**/*.js。
const clientAppIdx = process.argv.indexOf('--client-app')
if (clientAppIdx > 0) {
  const appDir = process.argv[clientAppIdx + 1]
  if (!appDir || !fs.existsSync(appDir)) {
    console.error(`--client-app 目录不存在：${appDir}`)
    process.exit(1)
  }
  const { applyClientBrand } = await import('./client/brand.mjs')
  const res = applyClientBrand(appDir, cfg, (m) => console.log(m))
  console.log(`\n客户端换皮：renderer=${res.renderer} cjs=${res.cjs} 文件=${res.files}`)
  console.log(`残留独立 TMS = ${res.residual.standalone}；受保护 TMS_* 标识符 = ${res.residual.protectedIds}`)
  if (res.residual.standalone !== 0) {
    console.error('客户端换皮后仍有独立 TMS 文案，失败')
    process.exit(1)
  }
}
