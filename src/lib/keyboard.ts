// iPhone'da klavye, sadece dokunuşun hemen içinde bir alana odaklanılırsa açılır.
// Ekran değişirken odak kaybolmasın diye dokunur dokunmaz gizli bir alana odaklanıyoruz;
// yazma ekranı açılınca odak asıl metin kutusuna geçer ve klavye açık kalır.
export function primeKeyboard() {
  let el = document.getElementById('kb-primer') as HTMLTextAreaElement | null
  if (!el) {
    el = document.createElement('textarea')
    el.id = 'kb-primer'
    el.setAttribute('aria-hidden', 'true')
    el.tabIndex = -1
    Object.assign(el.style, {
      position: 'fixed', top: '0', left: '0', width: '1px', height: '1px',
      opacity: '0', fontSize: '16px', pointerEvents: 'none',
    })
    document.body.appendChild(el)
  }
  el.focus()
}
