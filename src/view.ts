import { equipment, locations, quests, slots, statEntries, stats, treasures } from './content'
import type { Quest, Slot, Stat } from './content'
import { dateAt, periods, statValue, successChance, unlocked, xpToNextLevel } from './game'
import type { Game, QuestResult } from './game'

export type Page = 'explore' | 'journal' | 'inventory'
export type MarketTab = 'buy' | 'sell'

const pages = {
  explore: { label: 'Explore', icon: 'map' },
  journal: { label: 'Journal', icon: 'book-open' },
  inventory: { label: 'Inventory', icon: 'backpack' },
}

const locationEntries = Object.entries(locations)
const questEntries = Object.entries(quests)
const gearEntries = Object.entries(equipment)
const treasureEntries = Object.entries(treasures)

export function icon(name: string) {
  return `<i data-lucide="${name}" aria-hidden="true"></i>`
}

function gold(amount: number) {
  return `<span class="coin">${icon('coins')} <span>${amount} gold</span></span>`
}

export function header(game: Game, page: Page) {
  const date = dateAt(game.elapsed)
  return `<div class="topbar-inner">
    <button class="brand" data-action="page" data-id="explore" aria-label="SideQuesting home">
      <span class="brand-icon">${icon('compass')}</span>
      <span>SideQuesting</span>
    </button>
    <nav class="navigation" aria-label="Main">
      ${Object.entries(pages).map(([id, tab]) => `
        <button data-action="page" data-id="${id}" ${id === page ? 'aria-current="page"' : ''}>
          ${icon(tab.icon)} ${tab.label}
        </button>`).join('')}
    </nav>
    <div class="header-status"><span class="top-date" title="${date.period.label}">${icon(date.period.icon)} Day ${date.day}<span class="sr-only">, ${date.period.label}</span></span>
      <div class="wallet">${gold(game.gold)}</div></div>
  </div>`
}

export function sidebar(game: Game, currentLocation: string, page: Page) {
  const date = dateAt(game.elapsed)
  const requiredXp = xpToNextLevel(game.level)
  return `
    <section class="panel hero-sheet" aria-labelledby="hero-heading">
      <div class="hero-identity">
        <span class="hero-emblem">${icon('shield')}</span>
        <div><h2 id="hero-heading">Your Hero</h2><p>Level ${game.level} Adventurer</p></div>
      </div>
      <div class="experience">
        <div class="line-between"><span>Experience</span><strong>${game.xp} / ${requiredXp} XP</strong></div>
        <progress value="${game.xp}" max="${requiredXp}" aria-label="Experience to next level"></progress>
      </div>
      <dl class="stat-list">
        ${statEntries.map(([id, stat]) => {
          const { value, bonus } = statValue(game, id)
          return `<div class="stat-row">
            <dt><span class="stat-icon tone-${stat.color}">${icon(stat.icon)}</span>${stat.label}</dt>
            <dd>${bonus ? `<small aria-label="${bonus} from equipment">+${bonus}</small>` : ''}<strong>${value}</strong></dd>
          </div>`
        }).join('')}
      </dl>
    </section>
    <section class="panel day-sheet" aria-labelledby="day-heading">
      <div class="line-between"><h2 id="day-heading">Day ${date.day}</h2><span class="period-label">${date.period.label}</span></div>
      <ol class="periods" aria-label="Time of day">
        ${periods.map((period, index) => `<li aria-label="${period.label}" title="${period.label}" ${index === date.index ? 'aria-current="time"' : ''}>
          ${icon(period.icon)}
        </li>`).join('')}
      </ol>
      <button class="button button-quiet rest-button" data-action="rest">${icon('moon')} Rest until morning</button>
    </section>
    <section class="panel frontier" aria-labelledby="frontier-heading">
      <h2 id="frontier-heading">Beyond the Walls</h2>
      ${locationEntries.filter(([, location]) => location.level > 1).map(([id, location]) => {
        const open = unlocked(game, id)
        const selected = page === 'explore' && id === currentLocation
        return `<button class="frontier-row" data-action="location" data-id="${id}" aria-pressed="${selected}" ${open ? '' : 'disabled'}>
          <span class="stat-icon tone-${open ? location.color : 'neutral'}">${icon(location.icon)}</span>
          <span><strong>${location.name}</strong><small>${open ? location.description : `Unlocks at level ${location.level}`}</small></span>
          ${open ? '' : icon('lock')}
        </button>`
      }).join('')}
    </section>`
}

function questCard(game: Game, id: string, quest: Quest) {
  const status = game.quests[id]
  const stat = stats[quest.stat]
  return `<article class="panel quest-card">
    <div class="quest-layout">
      <span class="quest-icon tone-${stat.color}">${icon('scroll-text')}</span>
      <div class="quest-text">
        <h3>${quest.title}</h3>
        <p>${quest.description}</p>
        <ul class="quest-meta" aria-label="Quest details">
          <li>${icon('clock-3')} ${quest.periods} ${quest.periods === 1 ? 'period' : 'periods'}</li>
          <li>${icon(stat.icon)} ${stat.label}</li>
          ${status === 'completed' ? '' : `<li>${icon('target')} ${successChance(game, quest)}% success chance</li>`}
        </ul>
      </div>
    </div>
    <div class="quest-footer">
      <div class="quest-rewards" aria-label="Rewards on success">
        ${gold(quest.gold)} <span>${icon('sparkles')} ${quest.xp} XP</span> <span>${icon('gem')} Loot</span>
      </div>
      ${status === 'completed' ? `<span class="complete-label">${icon('circle-check')} Completed</span>` :
        `<button class="button button-primary" data-action="${status === 'accepted' ? 'embark' : 'accept'}" data-id="${id}">
          ${status === 'accepted' ? 'Embark' : 'Accept quest'}
        </button>`}
    </div>
  </article>`
}

export function explore(game: Game, currentLocation: string, marketTab: MarketTab) {
  const location = locations[currentLocation]
  if (!location) return ''
  return `
    <section class="city-banner" aria-labelledby="main-heading">
      <div class="city-copy">
        <span class="city-region">${icon('map-pin')} The Crownlands</span>
        <h1 id="main-heading" tabindex="-1">Ashford</h1>
        <p>Find work in the city, earn your keep,<br class="wide-only"> and prepare for the roads beyond.</p>
      </div>
    </section>
    <section class="districts" aria-labelledby="district-heading">
      <div class="section-heading"><h2 id="district-heading">City Districts</h2><span>Choose a place to visit</span></div>
      <div class="district-list">
        ${locationEntries.filter(([, place]) => place.level === 1).map(([id, place]) => {
          const ready = questEntries.filter(([questId, quest]) => quest.location === id && game.quests[questId] !== 'completed').length
          return `<button class="district-card" data-action="location" data-id="${id}" aria-pressed="${id === currentLocation}">
            <span class="district-top"><span class="district-icon tone-${place.color}">${icon(place.icon)}</span>
              ${id === currentLocation ? `<span class="selected-mark" aria-hidden="true">${icon('check')}</span>` : ''}</span>
            <strong>${place.name}</strong><span>${place.description}</span>
            <small>${icon('scroll-text')} ${ready ? `${ready} ${ready === 1 ? 'quest' : 'quests'}` : 'Quests complete'}</small>
          </button>`
        }).join('')}
      </div>
    </section>
    <section class="quest-board" aria-labelledby="board-heading">
      <div class="section-heading"><h2 id="board-heading" tabindex="-1">Quest Board</h2>
        ${location.market ? '<button class="button button-quiet" data-action="market" data-id="buy">Visit stall</button>' : `<span>${icon('map-pin')} ${location.name}</span>`}</div>
      <div class="card-stack">
        ${questEntries.filter(([, quest]) => quest.location === currentLocation).map(([id, quest]) => questCard(game, id, quest)).join('')}
      </div>
    </section>
    ${location.market ? market(game, marketTab) : ''}`
}

function empty(iconName: string, title: string, description: string) {
  return `<div class="panel empty"><span class="district-icon tone-neutral">${icon(iconName)}</span>
    <h3>${title}</h3><p>${description}</p></div>`
}

export function journal(game: Game) {
  const active = questEntries.filter(([id]) => game.quests[id] === 'accepted')
  const completed = questEntries.filter(([id]) => game.quests[id] === 'completed').length
  return `<div class="page-heading"><h1 id="main-heading" tabindex="-1">Quest Journal</h1>
    <p>${completed === questEntries.length ? 'You’ve completed every quest in the Crownlands.' : `${completed} of ${questEntries.length} quests completed`}</p></div>
    <section aria-labelledby="active-heading">
      <div class="section-heading"><h2 id="active-heading" tabindex="-1">Accepted Quests</h2><span>${active.length} active</span></div>
      <div class="card-stack">${active.length ? active.map(([id, quest]) => questCard(game, id, quest)).join('') :
        empty('scroll-text', 'No accepted quests', 'Visit a district to find work for your hero.')}</div>
    </section>
    <section class="quest-board" aria-labelledby="history-heading">
      <div class="section-heading"><h2 id="history-heading">Quest History</h2></div>
      ${game.history.length ? `<ol class="panel history">${game.history.map(result => {
        const quest = quests[result.quest]
        if (!quest) return ''
        const date = dateAt(result.returnedAt)
        return `<li>
          <span class="stat-icon tone-${result.success ? 'green' : 'rust'}">${icon(result.success ? 'circle-check' : 'circle-x')}</span>
          <div class="history-entry"><strong>${quest.title}</strong><p>${result.success ? quest.success : quest.failure}</p>
            <small>Day ${date.day} · ${date.period.label}</small></div>
          <span class="history-xp">+${result.xp} XP</span>
        </li>`
      }).join('')}</ol>` : empty('book-open', 'Your story is unwritten', 'Quest results will appear here after you return.')}
    </section>`
}

function bonusText(bonuses: Partial<Record<Stat, number>>) {
  return statEntries.flatMap(([id, stat]) => bonuses[id] ? [`+${bonuses[id]} ${stat.label}`] : []).join(' · ')
}

export function inventory(game: Game) {
  const owned = gearEntries.filter(([id]) => game.gear.includes(id))
  const loot = treasureEntries.filter(([id]) => game.loot[id])
  return `<div class="page-heading"><h1 id="main-heading" tabindex="-1">Inventory</h1><p>Equip gear to improve your chances on quests.</p></div>
    <section aria-labelledby="equipment-heading">
      <div class="section-heading"><h2 id="equipment-heading">Equipped</h2></div>
      <ul class="equipped-slots">${(Object.keys(slots) as Slot[]).map(id => {
        const slot = slots[id]
        const worn = game.worn[id]
        const item = worn ? equipment[worn] : undefined
        return `<li class="panel"><span class="stat-icon tone-${item ? 'green' : 'neutral'}">${icon(slot.icon)}</span>
          <small>${slot.label}</small><strong>${item?.name ?? 'Empty'}</strong></li>`
      }).join('')}</ul>
    </section>
    <section class="quest-board" aria-labelledby="pack-heading">
      <div class="section-heading"><h2 id="pack-heading">Gear in Your Pack</h2>
        <button class="button button-quiet" data-action="market" data-id="buy">${icon('store')} Visit market</button></div>
      ${owned.length ? `<div class="panel item-list">${owned.map(([id, item]) => {
        const worn = game.worn[item.slot] === id
        return itemRow(slots[item.slot].icon, item.name, `${slots[item.slot].label} · ${bonusText(item.bonuses)}`,
          `<button class="button ${worn ? 'button-quiet' : 'button-primary'}" data-action="equip" data-id="${id}">${worn ? 'Unequip' : 'Equip'}</button>`)
      }).join('')}</div>` : empty('shirt', 'Your pack has no gear', 'Buy equipment at Copper Market.')}
    </section>
    <section class="quest-board" aria-labelledby="loot-heading">
      <div class="section-heading"><h2 id="loot-heading">Loot</h2>
        ${loot.length ? '<button class="button button-quiet" data-action="market" data-id="sell">Sell at market</button>' : ''}</div>
      ${loot.length ? `<div class="panel item-list">${loot.map(([id, item]) =>
        itemRow('gem', item.name, `${item.value} gold each`, `<strong>×${game.loot[id]}</strong>`)).join('')}</div>` :
        empty('gem', 'No loot yet', 'Successful quests bring back treasures you can sell at the market.')}
    </section>`
}

function itemRow(iconName: string, name: string, description: string, action: string) {
  return `<div class="item-row"><span class="stat-icon tone-green">${icon(iconName)}</span>
    <div class="item-details"><strong>${name}</strong><small>${description}</small></div><div class="item-action">${action}</div></div>`
}

function market(game: Game, tab: MarketTab) {
  const loot = treasureEntries.filter(([id]) => game.loot[id])
  return `<section class="quest-board" aria-labelledby="market-heading">
    <div class="section-heading"><h2 id="market-heading" tabindex="-1">Market Stall</h2>${gold(game.gold)}</div>
    <div class="market-tabs" aria-label="Market stall">
      <button class="button" data-action="market-tab" data-id="buy" aria-pressed="${tab === 'buy'}">Buy gear</button>
      <button class="button" data-action="market-tab" data-id="sell" aria-pressed="${tab === 'sell'}">Sell loot</button>
    </div>
    ${tab === 'buy' ? `<div class="panel item-list">${gearEntries.map(([id, item]) => {
      const owned = game.gear.includes(id)
      return itemRow(slots[item.slot].icon, item.name, `${slots[item.slot].label} · ${bonusText(item.bonuses)}`,
        `${gold(item.price)}<button class="button button-primary" data-action="buy" data-id="${id}" ${owned || game.gold < item.price ? 'disabled' : ''}>${owned ? 'Owned' : 'Buy'}</button>`)
    }).join('')}</div>` : loot.length ? `<div class="panel item-list">${loot.map(([id, item]) =>
      itemRow('gem', item.name, `${game.loot[id]} in pack`, `${gold(item.value)}<button class="button button-primary" data-action="sell" data-id="${id}">Sell one</button>`)).join('')}</div>` :
      empty('gem', 'Nothing to sell', 'Bring back loot from a successful quest.')}
  </section>`
}

export function questResult(result: QuestResult) {
  const quest = quests[result.quest]
  if (!quest) return ''
  const date = dateAt(result.returnedAt)
  const loot = result.loot ? treasures[result.loot] : undefined
  const opened = locationEntries.filter(([, location]) => location.level > result.levelBefore && location.level <= result.levelAfter)
  return `<form method="dialog" class="result-card">
    <span class="quest-icon tone-${result.success ? 'green' : 'rust'}">${icon(result.success ? 'circle-check' : 'circle-x')}</span>
    <p class="result-kicker">${result.success ? 'Quest completed' : 'Quest failed'} · Day ${date.day}, ${date.period.label.toLowerCase()}</p>
    <h2 id="result-title">${quest.title}</h2>
    <p>${result.success ? quest.success : quest.failure}</p>
    <div class="result-rewards"><span>${icon('sparkles')} +${result.xp} XP</span>
      ${result.gold ? gold(result.gold) : ''}${loot ? `<span>${icon('gem')} ${loot.name}</span>` : ''}</div>
    ${result.levelAfter > result.levelBefore ? `<div class="level-up"><strong>Level ${result.levelAfter} reached</strong>
      ${opened.length ? `<p>New ${opened.length === 1 ? 'area' : 'areas'} unlocked · ${opened.map(([, place]) => place.name).join(' and ')}</p>` : ''}</div>` : ''}
    <button class="button button-primary" autofocus>Continue</button>
  </form>`
}
