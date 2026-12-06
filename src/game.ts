import { equipment, locations, quests, treasures } from './content'
import type { Quest, Slot, Stat } from './content'

export const periods = [
  { label: 'Morning', icon: 'sunrise' },
  { label: 'Afternoon', icon: 'sun' },
  { label: 'Evening', icon: 'sunset' },
  { label: 'Night', icon: 'moon' },
] as const

export type QuestResult = {
  quest: string
  success: boolean
  returnedAt: number
  xp: number
  gold: number
  loot: string | null
  levelBefore: number
  levelAfter: number
}

export type Game = {
  elapsed: number
  level: number
  xp: number
  gold: number
  gear: string[]
  worn: Partial<Record<Slot, string>>
  loot: Partial<Record<string, number>>
  quests: Partial<Record<string, 'accepted' | 'completed'>>
  history: QuestResult[]
}

export function newGame(): Game {
  return {
    elapsed: 0, level: 1, xp: 0, gold: 15, gear: [], worn: {}, loot: {}, quests: {}, history: [],
  }
}

export function dateAt(elapsed: number) {
  const index = elapsed % periods.length
  return { day: Math.floor(elapsed / periods.length) + 1, index, period: periods[index] ?? periods[0] }
}

export function rest(game: Game) {
  game.elapsed += periods.length - dateAt(game.elapsed).index
}

export function xpToNextLevel(level: number) {
  return 45 + (level - 1) * 15
}

export function statValue(game: Game, stat: Stat) {
  const bonus = Object.values(game.worn).reduce((total, item) => total + (equipment[item]?.bonuses[stat] ?? 0), 0)
  return { value: game.level + 1 + bonus, bonus }
}

export function unlocked(game: Game, location: string) {
  const requiredLevel = locations[location]?.level
  return requiredLevel !== undefined && game.level >= requiredLevel
}

export function successChance(game: Game, quest: Quest) {
  const difference = statValue(game, quest.stat).value - quest.difficulty
  return Math.max(15, Math.min(95, 65 + difference * 12))
}

export function accept(game: Game, id: string) {
  const quest = quests[id]
  if (!quest || !unlocked(game, quest.location) || game.quests[id]) return false
  game.quests[id] = 'accepted'
  return true
}

export function embark(game: Game, id: string): QuestResult | undefined {
  const quest = quests[id]
  if (!quest || game.quests[id] !== 'accepted' || !unlocked(game, quest.location)) return

  const success = Math.random() * 100 < successChance(game, quest)
  const levelBefore = game.level
  const xp = success ? quest.xp : quest.failureXp

  game.elapsed += quest.periods
  game.xp += xp

  while (game.xp >= xpToNextLevel(game.level)) {
    game.xp -= xpToNextLevel(game.level)
    game.level += 1
  }

  if (success) {
    game.gold += quest.gold
    game.loot[quest.loot] = (game.loot[quest.loot] ?? 0) + 1
    game.quests[id] = 'completed'
  }

  const result = {
    quest: id, success, returnedAt: game.elapsed, xp, gold: success ? quest.gold : 0,
    loot: success ? quest.loot : null, levelBefore, levelAfter: game.level,
  }
  game.history.unshift(result)
  return result
}

export function buy(game: Game, id: string) {
  const item = equipment[id]
  if (!item || game.gear.includes(id) || game.gold < item.price) return false
  game.gold -= item.price
  game.gear.push(id)
  return true
}

export function toggleEquipment(game: Game, id: string) {
  const item = equipment[id]
  if (!item || !game.gear.includes(id)) return false
  if (game.worn[item.slot] === id) delete game.worn[item.slot]
  else game.worn[item.slot] = id
  return true
}

export function sellLoot(game: Game, id: string) {
  const item = treasures[id]
  const quantity = game.loot[id] ?? 0
  if (!item || quantity < 1) return false
  if (quantity === 1) delete game.loot[id]
  else game.loot[id] = quantity - 1
  game.gold += item.value
  return true
}

