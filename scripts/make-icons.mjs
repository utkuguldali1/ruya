// Uygulama simgelerini (PNG) üretir: sisli gece göğü, yumuşak bulutlar ve hilal.
// Çalıştırma: node scripts/make-icons.mjs  (sonuçlar public/ klasörüne yazılır)
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

function crc32(buf) {
  let c, crc = 0xffffffff
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    crc = (crc >>> 8) ^ c
  }
  return (crc ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
const mix = (a, b, t) => a + (b - a) * t
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }

function png(size) {
  const rows = []
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3)
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size
      // Gökyüzü: üstte derin lacivert, altta sisli lila
      let r = mix(28, 150, v * v), g = mix(34, 140, v * v), b = mix(54, 180, v * v)
      // Bulutlar: alt kısımda yumuşak beyaz kümeler
      const clouds = [[0.2, 0.86, 0.26], [0.55, 0.9, 0.3], [0.88, 0.84, 0.24], [0.4, 0.98, 0.3]]
      let c = 0
      for (const [cx, cy, cr] of clouds) c = Math.max(c, 1 - smooth(cr * 0.55, cr, Math.hypot(u - cx, (v - cy) * 1.3)))
      r = mix(r, 236, c * 0.9); g = mix(g, 232, c * 0.9); b = mix(b, 244, c * 0.9)
      // Hilal: iki dairenin farkı, hafif parıltılı
      const d1 = Math.hypot(u - 0.5, v - 0.4), d2 = Math.hypot(u - 0.58, v - 0.35)
      const moon = (1 - smooth(0.17, 0.18, d1)) * smooth(0.15, 0.16, d2)
      const glow = Math.max(0, 1 - d1 / 0.38) ** 2 * 0.35
      r = mix(r, 255, Math.min(1, moon + glow)); g = mix(g, 244, Math.min(1, moon + glow)); b = mix(b, 214, Math.min(1, moon + glow))
      row[1 + x * 3] = r; row[2 + x * 3] = g; row[3 + x * 3] = b
    }
    rows.push(row)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0)),
  ])
}

writeFileSync('public/icon-192.png', png(192))
writeFileSync('public/icon-512.png', png(512))
writeFileSync('public/apple-touch-icon.png', png(180))
console.log('Simgeler üretildi.')
