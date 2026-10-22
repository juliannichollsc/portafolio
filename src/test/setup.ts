import '@testing-library/jest-dom/vitest';

// jsdom lacks matchMedia and the Font Loading API.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
// Dialog methods are not implemented by jsdom.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
// No WebGL in jsdom: report it as unavailable instead of logging "not implemented".
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];

beforeEach(() => {
  // The app keeps the URL hash in sync with the active scene; isolate tests from each other.
  history.replaceState(null, '', '/');
});
