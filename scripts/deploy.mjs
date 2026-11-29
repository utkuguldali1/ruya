// GitHub Pages'e yayın: uygulamayı /ruya/ adresi için derler ve sonucu "gh-pages" dalına
// yeni bir commit olarak ekler (geçmiş silinmez, zorla gönderme yok).
// GitHub bu dalı https://utkuguldali1.github.io/ruya/ adresinde yayınlar.
// Çalıştırma: npm run deploy
import { execSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts })
const out = (cmd) => execSync(cmd).toString().trim()
const WT = '.gh-pages' // gh-pages dalının geçici çalışma klasörü (git'e girmez)

run('npm test')
run('npx tsc -b')
run('npx vite build', { env: { ...process.env, BASE_PATH: '/ruya/' } })

// gh-pages dalını hazırla: uzakta varsa onu al, yoksa boş bir dal başlat.
if (existsSync(WT)) run(`git worktree remove --force ${WT}`)
const hasRemote = out('git ls-remote --heads origin gh-pages') !== ''
if (hasRemote) {
  run('git fetch -q origin gh-pages')
  run(`git worktree add -q -B gh-pages ${WT} origin/gh-pages`)
} else {
  run(`git worktree add -q --orphan -b gh-pages ${WT}`)
}

// Eski dosyaları temizle (.git hariç), yeni derlemeyi kopyala.
for (const f of readdirSync(WT)) if (f !== '.git') rmSync(join(WT, f), { recursive: true, force: true })
cpSync('dist', WT, { recursive: true })
writeFileSync(join(WT, '.nojekyll'), '') // GitHub'ın dosyaları olduğu gibi sunması için

const sha = out('git rev-parse --short HEAD')
run('git add -A', { cwd: WT })
if (out(`git -C ${WT} status --porcelain`) === '') {
  console.log('Değişiklik yok, yayın zaten güncel.')
} else {
  run(`git commit -q -m "Yayın ${sha}"`, { cwd: WT })
  run('git push -q origin gh-pages', { cwd: WT })
  console.log('\nYayınlandı: https://utkuguldali1.github.io/ruya/ (GitHub birkaç dakika içinde günceller)')
}
run(`git worktree remove --force ${WT}`)
