/** Tiny external store: changes only when the visitor crosses into another section. */
type Listener = () => void;

let active = 0;
const listeners = new Set<Listener>();

export const activeSectionStore = {
  get: () => active,
  set(next: number) {
    if (next === active) return;
    active = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
