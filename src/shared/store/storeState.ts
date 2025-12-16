// Composite store state type for Zustand slice typing.
// Import with `import type` only — this file creates circular type references
// that TypeScript resolves safely because all imports are type-only.

import type { AppSlice } from '../../entities/app/model/appSlice';
import type { ArenaSlice } from '../../entities/arena/model/arenaSlice';
import type { PlayerSlice } from '../../entities/player/model/playerSlice';
import type { EconomySlice } from '../../entities/economy/model/economySlice';
import type { SettingsSlice } from '../../entities/settings/model/settingsSlice';
import type { ArchiveSlice } from '../../entities/archive/model/archiveSlice';
import type { RaidSlice } from '../../entities/raid/model/raidSlice';

export type BaseGameState = AppSlice & ArenaSlice & PlayerSlice & EconomySlice & SettingsSlice & ArchiveSlice & RaidSlice;
