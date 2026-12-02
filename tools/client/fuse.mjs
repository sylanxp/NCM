// 读/改 Electron fuses（exe 里 "dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX" 哨兵后面的状态串）。
import fs from 'node:fs'

const SENTINEL = Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX', 'ascii')

// Electron 30+ FuseV1Options 顺序
export const FUSE_NAMES = [
  'RunAsNode',
  'EnableCookieEncryption',
  'EnableNodeOptionsEnvironmentVariable',
  'EnableNodeCliInspectArguments',
  'EnableEmbeddedAsarIntegrityValidation',
  'OnlyLoadAppFromAsar',
  'LoadBrowserProcessSpecificV8Snapshot',
  'GrantFileProtocolExtraPrivileges',
]

// 找到哨兵后的 states 起始字节。返回 { sentinel, base, count, states }（base = states 起始偏移）
export function locateFuse(buf) {
  const i = buf.indexOf(SENTINEL)
  if (i < 0) throw new Error('未找到 fuse 哨兵')
  const ver = buf[i + SENTINEL.length]
  let p = i + SENTINEL.length + 1
  let count = 0
  if (buf[p] > 0 && buf[p] <= 16) { count = buf[p]; p += 1 }
  const states = buf.slice(p, p + (count || 16))
  const plausible = [...states].every((c) => c === 0x30 || c === 0x31 || c === 0x72)
  if (ver !== 1 || !plausible) throw new Error(`fuse wire 不可用：ver=${ver} states=${JSON.stringify(states.toString('latin1'))}`)
  return { sentinel: i, base: p, count, states }
}

// 把 fuse[index] 从 '1' 翻成 '0'（返回新 states 字符串；若已是 '0' 则原样返回并标注 skipped）
export function flipFuse(buf, index = 4) {
  const loc = locateFuse(buf)
  const cur = String.fromCharCode(buf[loc.base + index])
  if (cur === '0') return { ...loc, states: loc.states.toString('latin1'), changed: false }
  if (cur !== '1') throw new Error(`fuse[${index}] 当前值异常：0x${buf[loc.base + index].toString(16)}`)
  buf[loc.base + index] = 0x30
  return { ...loc, states: buf.slice(loc.base, loc.base + loc.count).toString('latin1'), changed: true }
}

export function readFuseFile(exe) {
  return locateFuse(fs.readFileSync(exe))
}
