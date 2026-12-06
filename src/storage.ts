import { newGame } from './game'
import type { Game } from './game'

const saveKey = 'sidequesting.save.v1'

function wholeNumber(value: unknown, min = 0): value is number {
  return Number.isSafeInteger(value) && typeof value === 'number' && value >= min
}

function dictionary(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isGame(value: unknown): value is Game {
  return dictionary(value)
    && wholeNumber(value.elapsed) && wholeNumber(value.level, 1)
    && wholeNumber(value.xp) && wholeNumber(value.gold)
    && Array.isArray(value.gear) && value.gear.every(item => typeof item === 'string')
    && dictionary(value.worn) && Object.values(value.worn).every(item => typeof item === 'string')
    && dictionary(value.loot) && Object.values(value.loot).every(count => wholeNumber(count, 1))
    && dictionary(value.quests) && Object.values(value.quests).every(status => status === 'accepted' || status === 'completed')
    && Array.isArray(value.history) && value.history.every(entry =>
      dictionary(entry) && typeof entry.quest === 'string' && typeof entry.success === 'boolean'
      && wholeNumber(entry.returnedAt) && wholeNumber(entry.xp) && wholeNumber(entry.gold)
      && (entry.loot === null || typeof entry.loot === 'string')
      && wholeNumber(entry.levelBefore, 1) && wholeNumber(entry.levelAfter, 1),
    )
}

export function loadGame(): Game {
  try {
    const raw = localStorage.getItem(saveKey)
    const saved: unknown = raw === null ? null : JSON.parse(raw)
    if (isGame(saved)) return saved
  } catch {
    // The game can still run when storage is disabled or unreadable.
  }
  return newGame()
}

export function saveGame(game: Game) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(game))
    return true
  } catch {
    return false
  }
}
