import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/dm-serif-text/latin-400.css'
import {
  Backpack, Beer, BookOpen, Check, CircleCheck, CircleX, Clock3, Coins, Compass, Gem,
  Landmark, Lock, Map, MapPin, Moon, Mountain, ScrollText, Shield, Shirt, Sparkles,
  Store, Sun, Sunrise, Sunset, Sword, Swords, Target, Trees, createIcons,
} from 'lucide'
import { equipment, startingLocation, treasures } from './content'
import { accept, buy, dateAt, embark, rest, sellLoot, toggleEquipment, unlocked } from './game'
import { loadGame, saveGame } from './storage'
import { explore, header, inventory, journal, questResult, sidebar } from './view'
import type { MarketTab, Page } from './view'
import './style.css'

const icons = {
  Backpack, Beer, BookOpen, Check, CircleCheck, CircleX, Clock3, Coins, Compass, Gem,
  Landmark, Lock, Map, MapPin, Moon, Mountain, ScrollText, Shield, Shirt, Sparkles,
  Store, Sun, Sunrise, Sunset, Sword, Swords, Target, Trees,
}

const game = loadGame()
let page: Page = 'explore'
let location = startingLocation
let marketTab: MarketTab = 'buy'
let noticeTimer: number | undefined
let returnFocus: (() => void) | undefined

const root = document.querySelector<HTMLDivElement>('#app')!
root.innerHTML = `
  <a class="skip-link" href="#main-heading">Skip to content</a>
  <header class="topbar"></header>
  <div class="game-layout">
    <main id="main-content"></main>
    <aside class="sidebar" aria-label="Hero and world"></aside>
  </div>
  <dialog class="result-modal" aria-labelledby="result-title"></dialog>
  <div class="notice" role="status" aria-atomic="true"></div>`

const topbar = root.querySelector<HTMLElement>('.topbar')!
const main = root.querySelector<HTMLElement>('main')!
const aside = root.querySelector<HTMLElement>('aside')!
const dialog = root.querySelector<HTMLDialogElement>('dialog')!
const notice = root.querySelector<HTMLElement>('.notice')!

function render() {
  topbar.innerHTML = header(game, page)
  if (page === 'explore') main.innerHTML = explore(game, location, marketTab)
  if (page === 'journal') main.innerHTML = journal(game)
  if (page === 'inventory') main.innerHTML = inventory(game)
  aside.innerHTML = sidebar(game, location, page)
  createIcons({ icons })
}

function findButton(action: string, id?: string, section: ParentNode = root) {
  return Array.from(section.querySelectorAll<HTMLButtonElement>('button[data-action]')).find(button =>
    button.dataset.action === action && button.dataset.id === id && !button.disabled,
  )
}

function focusHeading(id: string, alwaysScroll = true) {
  const heading = document.getElementById(id)
  if (!heading) return
  heading.focus({ preventScroll: true })
  const { top } = heading.getBoundingClientRect()
  if (alwaysScroll || top < 72 || top > window.innerHeight - 185) heading.scrollIntoView({ block: 'start' })
}

function announce(message: string) {
  notice.textContent = message
  notice.classList.add('visible')
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.classList.remove('visible')
    notice.textContent = ''
  }, 4500)
}

function update(message?: string) {
  const saved = saveGame(game)
  render()
  if (!saved) announce('Progress couldn’t be saved to this browser.')
  else if (message) announce(message)
}

dialog.addEventListener('close', () => {
  dialog.replaceChildren()
  returnFocus?.()
  returnFocus = undefined
})

root.addEventListener('click', event => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest<HTMLButtonElement>('button[data-action]')
  if (!button || button.disabled) return
  const { action, id } = button.dataset

  switch (action) {
    case 'page':
      if (id !== 'explore' && id !== 'inventory' && id !== 'journal') return
      page = id
      render()
      window.scrollTo({ top: 0 })
      document.getElementById('main-heading')?.focus({ preventScroll: true })
      break
    case 'location':
      if (!id || !unlocked(game, id)) return
      page = 'explore'
      location = id
      render()
      focusHeading('board-heading', false)
      break
    case 'market':
      if (id !== 'buy' && id !== 'sell') return
      page = 'explore'
      location = 'market'
      marketTab = id
      render()
      focusHeading('market-heading')
      break
    case 'market-tab':
      if (id !== 'buy' && id !== 'sell') return
      marketTab = id
      render()
      findButton(action, id)?.focus({ preventScroll: true })
      break
    case 'rest':
      rest(game)
      update(`Rested until the morning of day ${dateAt(game.elapsed).day}.`)
      findButton(action)?.focus({ preventScroll: true })
      break
    case 'accept':
      if (!id || !accept(game, id)) return
      update('Quest accepted. Embark here or from your journal.')
      findButton('embark', id)?.focus({ preventScroll: true })
      break
    case 'embark': {
      if (!id) return
      const result = embark(game, id)
      if (!result) return
      update()
      returnFocus = () => {
        const retry = findButton('embark', id)
        if (retry) retry.focus({ preventScroll: true })
        else document.getElementById(page === 'explore' ? 'board-heading' : 'active-heading')?.focus({ preventScroll: true })
      }
      dialog.innerHTML = questResult(result)
      createIcons({ icons, root: dialog })
      dialog.showModal()
      break
    }
    case 'buy':
      if (!id || !buy(game, id)) return
      update(`${equipment[id]?.name} added to your inventory.`)
      findButton('market-tab', 'buy')?.focus({ preventScroll: true })
      break
    case 'equip':
      if (!id || !toggleEquipment(game, id)) return
      update()
      findButton(action, id)?.focus({ preventScroll: true })
      break
    case 'sell': {
      if (!id || !sellLoot(game, id)) return
      update(`${treasures[id]?.name} sold for ${treasures[id]?.value} gold.`)
      const next = findButton(action, id) ?? findButton('market-tab', 'sell')
      next?.focus({ preventScroll: true })
      break
    }
  }
})

render()
