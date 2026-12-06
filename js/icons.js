const paths = {
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 7-7"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  trophy: '<path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 4v5m-4 1h8"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7m-6-5 1.5 1.5 3-3"/>',
  flag: '<path d="M5 22V3m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
  shield: '<path d="M12 22S4 18 4 10V5l8-3 8 3v5c0 8-8 12-8 12Z"/><path d="m8.5 11 2.5 2.5 4.5-5"/>',
  star: '<path d="m12 2 3.1 6.3 7 .9-5.1 5 1.3 7-6.3-3.3L5.7 21l1.3-6.8-5.1-5 7-.9Z"/>',
  house: '<path d="m2 11 10-8 10 8M5 10v10h14V10M2 21h20m-12-1v-6h4v6"/>',
  basement: '<path d="m2 10 10-7 10 7M5 8v13h14V8M2 15h20m-13 3h6"/>',
  office: '<path d="M5 21V3h14v18M2 21h20M8 7h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1m-5 6v-3h2v3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4m0 3h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart: '<path d="M20.2 5.2a5 5 0 0 0-7.1 0L12 6.3l-1.1-1.1a5 5 0 0 0-7.1 7.1L12 21l8.2-8.7a5 5 0 0 0 0-7.1Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<path d="M12 3 2 21h20L12 3Zm0 7v4m0 3h.01"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm10 9-10 5-10-5m20 4-10 5-10-5"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
};

export function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
