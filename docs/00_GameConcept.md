# High-level concept
We are making a single-player, turn-based, one hero RPG.

# Player Fantasy
The main fantasy is becoming more powerful in order to unlock new areas of the world, and unlocking new areas of the world to become more powerful.

# Player agency
Player decides what the hero spends his time on; player doesn't do any direct actions like walking or fighting.

Each day is split into morning, afternoon, evening and night, and actions takes 0 or more sections (or days).

# Gameplay Loop
The main loop is as follows
- Player starts in a city as level 1 hero with no equiment
- Player explores various locations in the city (Tavern, Temple, Marketplace), finds and accepts quests
- Player embarks on a quest
- The quest is resolved based on player's stats mixed with some randomness
- If successful, players earns rewards and experience. Even if unsuccessful, player still earns experience.
- Player levels up if he has enough
- Player sells loot and buys better equipment, enabling him to do more difficult quests in the future

# Coding agents
The development is done by coding agents (Codex, Claude Code). Human operator provides input, but does not edit or read the code.

# Tech
The game is browser-based client-side game.
Main tech is HTML, Typescript, Vite.

# Development
Data, model and interface should be separate.
The game should be easy to expand.