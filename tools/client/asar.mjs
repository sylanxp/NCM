// 极简 asar 读写器（无第三方依赖）：list / extract / pack。
// 格式：u32(4) | u32(size) | u32(size-4) | u32(jsonLen) | json | pad4 | 数据区（offset 相对数据区起点）。
// pack 输出与 A 阶段部署件字节一致的前提：tree 排序、header 16 字节头、unpacked 回补顺序都必须与旧实现一致。
import fs from 'node:fs'
import path from 'node:path'

export function readHeader(file) {
  const fd = fs.openSync(file, 'r')
  try {
    const pre = Buffer.alloc(16)
    fs.readSync(fd, pre, 0, 16, 0)
    if (pre.readUInt32LE(0) !== 4) throw new Error('not an asar (pickle header)')
    const size = pre.readUInt32LE(4)      // 8 之后的头部字节数（含 4+4 长度字段与 pad）
    const jsonLen = pre.readUInt32LE(12)  // JSON 本体长度
    const jsonBuf = Buffer.alloc(jsonLen)
    fs.readSync(fd, jsonBuf, 0, jsonLen, 16)
    const header = JSON.parse(jsonBuf.toString('utf8'))
    const dataOffset = 8 + size
    return { header, dataOffset, jsonLen, size, fileSize: fs.statSync(file).size }
  } finally { fs.closeSync(fd) }
}

export function walkFiles(header) {
  const out = []
  const walk = (node, prefix) => {
    for (const [name, ent] of Object.entries(node.files || {})) {
      const rel = prefix ? prefix + '/' + name : name
      if (ent.files) walk(ent, rel)
      else out.push({ rel, ent })
    }
  }
  walk(header, '')
  return out
}

export function listAsar(file, log = console.log) {
  const { header, dataOffset, jsonLen, size, fileSize } = readHeader(file)
  const files = walkFiles(header)
  const unpacked = files.filter((f) => f.ent.unpacked)
  log(`asar: ${file}`)
  log(`files=${files.length} unpacked=${unpacked.length} jsonLen=${jsonLen} headerSize=${size} dataOffset=${dataOffset} fileSize=${fileSize}`)
  log(`integrityFields=${files.filter((f) => f.ent.integrity).length}`)
  for (const f of unpacked) log('  unpacked:', f.rel)
  return { files, unpacked }
}

export function extractAsar(file, outDir, log = console.log) {
  const { header, dataOffset } = readHeader(file)
  const fd = fs.openSync(file, 'r')
  const files = walkFiles(header)
  try {
    for (const { rel, ent } of files) {
      const dest = path.join(outDir, rel)
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      if (ent.unpacked) { log('skip(unpacked):', rel); continue }
      const buf = Buffer.alloc(ent.size)
      if (ent.size) fs.readSync(fd, buf, 0, ent.size, dataOffset + Number(ent.offset))
      fs.writeFileSync(dest, buf)
    }
  } finally { fs.closeSync(fd) }
  log(`extracted ${files.length} entries -> ${outDir}`)
  return files.length
}

function buildTree(root) {
  const stat = fs.statSync(root)
  if (!stat.isDirectory()) throw new Error('pack expects a directory')
  const node = { files: {} }
  for (const name of fs.readdirSync(root).sort()) {
    const p = path.join(root, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) node.files[name] = buildTree(p)
    else node.files[name] = { size: st.size, _path: p }
  }
  return node
}

export function packAsar(srcDir, outFile, unpackedFrom, log = console.log) {
  const tree = buildTree(srcDir)
  const unpackedRoot = unpackedFrom || outFile + '.unpacked'
  // 0) 把 .unpacked 目录里、解包树里没有的文件补回 header（否则那些文件 Electron 找不到）
  if (fs.existsSync(unpackedRoot)) {
    const addUp = (root, node, prefix) => {
      for (const name of fs.readdirSync(root)) {
        const p = path.join(root, name)
        const rel = prefix ? prefix + '/' + name : name
        if (fs.statSync(p).isDirectory()) {
          node.files[name] = node.files[name] || { files: {} }
          addUp(p, node.files[name], rel)
        } else if (!node.files[name]) {
          node.files[name] = { size: fs.statSync(p).size, unpacked: true }
        }
      }
    }
    addUp(unpackedRoot, tree, '')
  }
  // 第一遍：分配 offset（.unpacked 目录里存在的文件按 unpacked 标记，不进数据区）
  let cursor = 0
  const ordered = []
  const assign = (node, prefix) => {
    for (const [name, ent] of Object.entries(node.files)) {
      const rel = prefix ? prefix + '/' + name : name
      if (ent.files) { assign(ent, rel); continue }
      const upPath = path.join(unpackedRoot, rel)
      if (fs.existsSync(upPath)) {
        ent.size = fs.statSync(upPath).size
        ent.unpacked = true
        delete ent._path
        continue
      }
      const buf = fs.readFileSync(ent._path)
      ent.size = buf.length
      ent.offset = String(cursor)
      cursor += buf.length
      ordered.push({ ent, buf })
    }
  }
  assign(tree, '')
  const clean = (node) => {
    for (const ent of Object.values(node.files)) {
      if (ent.files) { clean(ent); continue }
      delete ent._path
    }
  }
  clean(tree)
  const json = JSON.stringify(tree)
  const jsonLen = Buffer.byteLength(json)
  const pad = (4 - ((8 + jsonLen) % 4)) % 4
  const size = 8 + jsonLen + pad
  const head = Buffer.alloc(16 + jsonLen + pad)
  head.writeUInt32LE(4, 0)
  head.writeUInt32LE(size, 4)
  head.writeUInt32LE(size - 4, 8)
  head.writeUInt32LE(jsonLen, 12)
  head.write(json, 16, 'utf8')
  const fd = fs.openSync(outFile, 'w')
  try {
    fs.writeSync(fd, head, 0, head.length, 0)
    let at = head.length
    for (const { buf } of ordered) { fs.writeSync(fd, buf, 0, buf.length, at); at += buf.length }
  } finally { fs.closeSync(fd) }
  log(`packed ${ordered.length} files, ${cursor} bytes payload -> ${outFile} (${fs.statSync(outFile).size} bytes)`)
  return ordered.length
}
