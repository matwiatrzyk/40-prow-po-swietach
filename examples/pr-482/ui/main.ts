// Strona koszyka do nagrania dowodu wizualnego. Liczy tym samym kodem co testy (src/cart).
import { checkoutTotal, subtotal, type CartItem } from '../src/cart/CartService'

const items: CartItem[] = [
  { name: 'Sweter z reniferem', price: 89, qty: 1 },
  { name: 'Skarpety świąteczne', price: 15.5, qty: 2 },
]

const zl = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł'
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

$('items').innerHTML = items
  .map(i => `<li><span>${i.name}${i.qty > 1 ? ` × ${i.qty}` : ''}</span><b>${zl(i.price * i.qty)}</b></li>`)
  .join('')

let code = ''

function render() {
  const r = checkoutTotal(items, code || undefined)
  $('subtotal').textContent = zl(subtotal(items))
  $('total').textContent = zl(r.total)
  const msg = $('msg')
  if (r.error === 'UNKNOWN_CODE') msg.textContent = 'Nie znamy takiego kodu.'
  else if (r.error === 'MIN_ORDER') msg.textContent = 'Ten kod działa od 100 zł.'
  else msg.textContent = code ? `Kod ${code.toUpperCase()} dodany.` : ''
  msg.className = 'msg' + (r.error ? ' err' : code ? ' ok' : '')
  $('discount-row').hidden = !r.discount
  $('code-name').textContent = code.toUpperCase()
  $('discount').textContent = '−' + zl(r.discount)
}

$('apply').addEventListener('click', () => { code = $<HTMLInputElement>('code').value.trim(); render() })
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') $('apply').click() })
$('pay').addEventListener('click', () => {
  const p = $('paid')
  p.textContent = `Płatność ${$('total').textContent} przyjęta. Dziękujemy!`
  p.hidden = false
})

render()
