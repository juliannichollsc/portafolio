import { useSyncExternalStore } from 'react';
import { universeStore } from './universe';

export const useUniverse = () => useSyncExternalStore(universeStore.subscribe, universeStore.get, universeStore.get);
