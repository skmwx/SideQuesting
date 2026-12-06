export const stats = {
  strength: { label: 'Strength', icon: 'swords', color: 'rust' },
  intelligence: { label: 'Intelligence', icon: 'book-open', color: 'plum' },
  charisma: { label: 'Charisma', icon: 'sparkles', color: 'gold' },
} as const

export type Stat = keyof typeof stats

export const statEntries = Object.entries(stats) as [Stat, (typeof stats)[Stat]][]

export const slots = {
  hand: { label: 'Hand', icon: 'sword' },
  body: { label: 'Body', icon: 'shirt' },
  charm: { label: 'Charm', icon: 'gem' },
} as const

export type Slot = keyof typeof slots

type Location = {
  name: string
  description: string
  icon: string
  color: string
  level: number
  market?: boolean
}

export const locations: Record<string, Location> = {
  tavern: {
    name: 'The Wayfarer’s Rest', description: 'Tall tales and honest work.',
    icon: 'beer', color: 'gold', level: 1,
  },
  temple: {
    name: 'Temple of Dawn', description: 'Old wisdom and quiet prayers.',
    icon: 'landmark', color: 'plum', level: 1,
  },
  market: {
    name: 'Copper Market', description: 'Tools of the trade for sale.',
    icon: 'store', color: 'green', level: 1, market: true,
  },
  wildwood: {
    name: 'The Wildwood', description: 'Old paths beneath the pines.',
    icon: 'trees', color: 'green', level: 2,
  },
  ridge: {
    name: 'Greywatch Ridge', description: 'A lonely pass above the clouds.',
    icon: 'mountain', color: 'plum', level: 3,
  },
}

export const startingLocation = 'tavern'

type Equipment = {
  name: string
  slot: Slot
  price: number
  bonuses: Partial<Record<Stat, number>>
}

export const equipment: Record<string, Equipment> = {
  cudgel: { name: 'Ashwood Cudgel', slot: 'hand', price: 24, bonuses: { strength: 2 } },
  primer: { name: 'Apprentice’s Primer', slot: 'hand', price: 26, bonuses: { intelligence: 2 } },
  cloak: { name: 'Wayfarer’s Cloak', slot: 'body', price: 28, bonuses: { charisma: 2 } },
  blade: { name: 'Ironbound Blade', slot: 'hand', price: 58, bonuses: { strength: 4 } },
  lantern: { name: 'Seer’s Lantern', slot: 'charm', price: 60, bonuses: { intelligence: 3 } },
  brooch: { name: 'Silverleaf Brooch', slot: 'charm', price: 62, bonuses: { charisma: 3 } },
}

export const treasures: Record<string, { name: string; value: number }> = {
  buckle: { name: 'Brass Buckle', value: 10 },
  token: { name: 'Sunstone Token', value: 13 },
  silk: { name: 'Embroidered Silk', value: 15 },
  amber: { name: 'Wildwood Amber', value: 22 },
  seal: { name: 'Greywatch Seal', value: 30 },
}

export type Quest = {
  title: string
  location: string
  description: string
  stat: Stat
  difficulty: number
  periods: number
  gold: number
  xp: number
  failureXp: number
  loot: string
  success: string
  failure: string
}

export const quests: Record<string, Quest> = {
  cellar: {
    title: 'Trouble Below the Tavern', location: 'tavern',
    description: 'Something has been gnawing through the ale casks. The innkeeper needs someone to clear the cellar.',
    stat: 'strength', difficulty: 2, periods: 1, gold: 22, xp: 30, failureXp: 15, loot: 'buckle',
    success: 'You cleared the cellar and plugged the drain where the rats were getting in. The innkeeper paid up before you’d even washed your hands.',
    failure: 'The rats scattered into the walls and came back the moment you turned away. You return with a better idea of where to place the traps.',
  },
  bell: {
    title: 'The Silent Bell', location: 'temple',
    description: 'The dawn bell has fallen silent. Find out what went wrong in the temple’s old bell tower.',
    stat: 'intelligence', difficulty: 3, periods: 2, gold: 26, xp: 35, failureXp: 18, loot: 'token',
    success: 'You traced the fault to a bent pin in the bell’s mechanism. By the time you left the tower, all of Ashford had heard your work.',
    failure: 'You couldn’t free the clapper without damaging it. You took careful notes on the mechanism for another attempt.',
  },
  bargain: {
    title: 'A Bargain at the Gate', location: 'market',
    description: 'A guild dispute is holding a merchant’s wagon at the city gate. Talk the two sides into a fair deal.',
    stat: 'charisma', difficulty: 3, periods: 2, gold: 28, xp: 35, failureXp: 18, loot: 'silk',
    success: 'You convinced both sides to split the toll. The wagon rolled through before the guards could change shifts.',
    failure: 'The guild clerk went home before anyone could agree. You learned which terms the merchant is willing to concede next time.',
  },
  bridge: {
    title: 'Across Briar Bridge', location: 'wildwood',
    description: 'A storm pulled the footbridge loose. Help the foresters haul it back into place before the river rises.',
    stat: 'strength', difficulty: 5, periods: 3, gold: 43, xp: 48, failureXp: 24, loot: 'amber',
    success: 'You hauled the last beam onto its moorings just as the river took another yard of bank. The foresters can get home again.',
    failure: 'The current tore your rope free. You marked a sturdier anchor upstream for the next attempt.',
  },
  trail: {
    title: 'The Forester’s Marks', location: 'wildwood',
    description: 'A missing surveyor left strange marks on the trees. Read the trail and bring her back to camp.',
    stat: 'intelligence', difficulty: 5, periods: 4, gold: 47, xp: 52, failureXp: 26, loot: 'amber',
    success: 'The marks recorded the direction of running water. You followed them to a sheltered ravine where the surveyor was waiting out an injured ankle.',
    failure: 'The markings led you in a circle. Back at camp you found a clue in the surveyor’s notes that might make sense of the trail.',
  },
  truce: {
    title: 'A Truce at the Summit', location: 'ridge',
    description: 'Two rival patrols claim the same mountain pass. Broker a truce before the winter supply wagons arrive.',
    stat: 'charisma', difficulty: 7, periods: 5, gold: 66, xp: 65, failureXp: 33, loot: 'seal',
    success: 'Both captains agreed to escort the first wagon together. By sundown, the chain across the pass was down.',
    failure: 'The captains walked away before the terms were settled. One of the quartermasters quietly told you what might bring them back to the table.',
  },
  beacon: {
    title: 'Light the Last Beacon', location: 'ridge',
    description: 'The ridge beacon lies at the top of a ruined watchtower. Reach it and light the way for the next caravan.',
    stat: 'strength', difficulty: 8, periods: 6, gold: 75, xp: 72, failureXp: 36, loot: 'seal',
    success: 'You braced the broken stair and carried fuel to the roof. The caravan below signalled back before the flame had even steadied.',
    failure: 'Loose stone blocked the climb. You made a safe descent and marked a route up the other side of the tower.',
  },
}
