import { useSyncExternalStore } from 'react';
import { activeSectionStore } from '../animation/activeSectionStore';

/** Index of the section the visitor is currently in. Updates only on section change. */
export const useActiveSection = () =>
  useSyncExternalStore(activeSectionStore.subscribe, activeSectionStore.get, activeSectionStore.get);
