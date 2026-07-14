export const themeColors = {
  bg: '#000000',
  cardBg: 'rgba(5, 5, 5, 0.85)',
  borderColor: 'rgba(255, 255, 255, 0.05)',
  
  // Status Colors (Black, Orange, and Green palette)
  safe: {
    text: 'text-[#00ff66]',
    bg: 'bg-[#00ff66]/10',
    border: 'border-[#00ff66]/25',
    color: '#00ff66'
  },
  warning: {
    text: 'text-[#ff9000]',
    bg: 'bg-[#ff9000]/10',
    border: 'border-[#ff9000]/25',
    color: '#ff9000'
  },
  high: {
    text: 'text-[#ff6b00]',
    bg: 'bg-[#ff6b00]/10',
    border: 'border-[#ff6b00]/25',
    color: '#ff6b00'
  },
  critical: {
    text: 'text-[#ff2a00]',
    bg: 'bg-[#ff2a00]/10',
    border: 'border-[#ff2a00]/25',
    color: '#ff2a00'
  }
};

export const theme = {
  typography: {
    display: 'font-mono text-2xl font-black tracking-tight text-white'
  }
};
