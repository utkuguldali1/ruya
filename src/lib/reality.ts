// Gerçeklik testleri: gün içinde "şu an rüyada mıyım?" diye gerçekten kontrol etme alışkanlığı.
// Uyanıkken düzenli yapılan test, zamanla rüyada da yapılır ve rüyada olduğunu fark ettirir.

export const REALITY_TESTS: { title: string; how: string }[] = [
  { title: 'Burnunu tut', how: 'Burnunu sıkıca tut ve burnundan nefes almayı dene. Rüyada hava yine geçer.' },
  { title: 'Ellerine bak', how: 'Ellerine bak, parmaklarını tek tek say. Rüyada sayı ya da şekil tutmaz.' },
  { title: 'Bir yazıyı iki kez oku', how: 'Yakındaki bir yazıyı oku, başka yere bak, sonra tekrar oku. Rüyada yazı değişir.' },
  { title: 'Saate bak', how: 'Saate bak, gözünü çek, yeniden bak. Rüyada rakamlar anlamsızlaşır ya da değişir.' },
  { title: 'Avucunu it', how: 'Bir parmağınla diğer avucunun içine bastır. Rüyada parmak içinden geçebilir.' },
  { title: 'Nasıl geldin?', how: 'Buraya nasıl geldiğini hatırlamaya çalış. Rüyada başlangıç hep bulanıktır.' },
]

/** Rastgele bir test seçer (istenirse az önce gösterileni hariç tutar). */
export function pickTest(exclude?: string) {
  const options = REALITY_TESTS.filter((t) => t.title !== exclude)
  return options[Math.floor(Math.random() * options.length)]
}

const KEY = 'ruya-testler'

type Counts = Record<string, number>

function read(): Counts {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Counts
  } catch {
    return {}
  }
}

export function testsDone(day: string): number {
  return read()[day] ?? 0
}

/** Bugünün test sayısını bir artırır; son 60 günü tutar. */
export function markTestDone(day: string): number {
  const c = read()
  c[day] = (c[day] ?? 0) + 1
  const keep = Object.keys(c).sort().slice(-60)
  const trimmed: Counts = {}
  for (const k of keep) trimmed[k] = c[k]
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed))
  } catch {
    /* depolama yoksa sayaç sadece bu ekranda kalır */
  }
  return trimmed[day]
}

export const DAILY_GOAL = 6
