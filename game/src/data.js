/* Local, hand-painted crops. No assets or network dependencies. */
window.Vale = {
  W: 1280, H: 800, field: { x: 236, y: 324, size: 44, cols: 12, rows: 8 },
  seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
  tools: ['Hoe', 'Seed bag', 'Watering can', 'Harvest'],
  crops: [
    { name: 'Turnip', color: '#eee2b5', leaf: '#60934c', seed: 5, sell: 18, days: 3, seasons: [0, 2] },
    { name: 'Carrot', color: '#e78c3d', leaf: '#538948', seed: 8, sell: 28, days: 4, seasons: [0, 2] },
    { name: 'Wheat', color: '#e8bd51', leaf: '#a4ad52', seed: 10, sell: 36, days: 4, seasons: [1, 2] },
    { name: 'Tomato', color: '#d85b42', leaf: '#51824b', seed: 14, sell: 48, days: 5, seasons: [1] },
    { name: 'Pumpkin', color: '#d98a35', leaf: '#527944', seed: 20, sell: 72, days: 6, seasons: [2] }
  ],
  upgrades: [
    { key: 'can', name: 'Copper watering can', price: 65, detail: 'Water a cross of five plots at once.' },
    { key: 'sprinkler', name: 'Dewcatcher sprinkler', price: 100, detail: 'Waters the central 3 × 3 every dawn.' },
    { key: 'expansion', name: 'Open the east field', price: 140, detail: 'Unlock 32 more plots for your garden.' },
    { key: 'boots', name: 'Trail-worn boots', price: 80, detail: 'Walk 45% faster around the vale.' }
  ],
  palettes: [
    { grass: '#91a65d', light: '#a6b970', dark: '#7f984f', tree: '#537c46', sky: '#e9e9bc' },
    { grass: '#9daa55', light: '#b5bd68', dark: '#879b47', tree: '#4b7540', sky: '#f2e3ad' },
    { grass: '#b6a15b', light: '#c6b071', dark: '#9a914b', tree: '#a9753e', sky: '#edd0a0' },
    { grass: '#ccd6c6', light: '#e0e6d7', dark: '#b5c3b1', tree: '#698574', sky: '#dde6df' }
  ]
};
