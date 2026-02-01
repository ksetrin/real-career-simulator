import type { UseBoundStore, StoreApi } from 'zustand';
import type { GameState } from './types';

let registeredStore: UseBoundStore<StoreApi<GameState>> | null = null;

/**
 * Registers the global Zustand store instance into the shared layer.
 * This should be called once at application bootstrap before rendering any components that consume the store.
 */
export function registerGameStore(store: UseBoundStore<StoreApi<GameState>>) {
  registeredStore = store;
}

/**
 * Game store hook delegating transparently to the registered Zustand store instance.
 * Satisfies FSD dependency rules by keeping the shared layer unaware of entities and app composition.
 */
export function useGameStore(): GameState;
export function useGameStore<T>(selector: (state: GameState) => T): T;
export function useGameStore<T>(selector?: (state: GameState) => T): T | GameState {
  if (!registeredStore) {
    throw new Error('[GameStore Registry] useGameStore was called before registerGameStore was executed.');
  }
  return selector ? registeredStore(selector) : registeredStore();
}

// Expose standard non-react store APIs to ensure full compatibility with background scripts, migrations, and utils
useGameStore.getState = (): GameState => {
  if (!registeredStore) {
    throw new Error('[GameStore Registry] useGameStore.getState was called before registerGameStore was executed.');
  }
  return registeredStore.getState();
};

useGameStore.setState = (
  nextStateOrUpdater: Partial<GameState> | ((state: GameState) => Partial<GameState>),
  shouldReplace?: boolean
) => {
  if (!registeredStore) {
    throw new Error('[GameStore Registry] useGameStore.setState was called before registerGameStore was executed.');
  }
  if (shouldReplace) {
    registeredStore.setState(
      nextStateOrUpdater as GameState | ((state: GameState) => GameState),
      true
    );
  } else {
    registeredStore.setState(
      nextStateOrUpdater as GameState | Partial<GameState> | ((state: GameState) => GameState | Partial<GameState>),
      false
    );
  }
};

useGameStore.subscribe = (
  listener: (state: GameState, prevState: GameState) => void
) => {
  if (!registeredStore) {
    throw new Error('[GameStore Registry] useGameStore.subscribe was called before registerGameStore was executed.');
  }
  return registeredStore.subscribe(listener);
};
