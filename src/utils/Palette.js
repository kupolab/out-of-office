// Color palette — all hex values used throughout the game
export const Palette = {
    // Floor — warm carpet (cheerful office)
    FLOOR_A: '#6b7280',
    FLOOR_B: '#707888',
    FLOOR_HI: '#8890a0',

    // Walls — friendly purple-blue
    WALL_DARK: '#2a2a50',
    WALL_MID: '#3a3a70',
    WALL_TOP: '#6060b8',
    WALL_HI: '#9090dd',

    // Decorations
    PLANT_GREEN: '#4caf50',
    PLANT_DARK: '#2e7d32',
    PLANT_POT: '#8d6e63',
    PLANT_POT_HI: '#a1887f',
    WATER_BLUE: '#81d4fa',
    WATER_BODY: '#b0bec5',
    WATER_DARK: '#78909c',

    // Player
    SKIN: '#ffcc80',
    SKIN_SH: '#d4956a',
    HAIR: '#3e2723',
    SHIRT: '#29b6f6',
    SHIRT_HI: '#81d4fa',
    SHIRT_SH: '#0277bd',
    PANTS: '#37474f',
    SHOE: '#212121',
    TIE: '#ff7043',
    TIE_HI: '#ffab91',

    // Calendar enemy
    CAL_RED: '#ff1744',
    CAL_DARK: '#c0001a',
    CAL_HDR: '#ff616f',
    CAL_BODY: '#ffcdd2',

    // Reply-All enemy
    REPLY_BLUE: '#1565c0',
    REPLY_HI: '#42a5f5',

    // Synergy Guy
    SYN_SUIT: '#4a148c',
    SYN_SKIN: '#ffcc80',

    // Coffee powerup
    CUP_BROWN: '#6d4c41',
    CUP_MID: '#8d6e63',
    CUP_LID: '#bcaaa4',
    LIQUID: '#f4a820',

    // Desk — lighter, cooler grey so they stand out from floor
    DESK_1: '#7a8d9e',
    DESK_2: '#8ea0b0',
    DESK_HI: '#b0c0cc',
    SCREEN: '#0a1628',
    SCR_GLOW: '#1a3a68',
    SCR_BRT: '#4499ff',
    SCR_HI: '#88ccff',

    // EXIT sign
    EXIT_RED: '#c0001a',
    EXIT_TXT: '#f5f5ff',

    // UI
    GREEN: '#00e676',
    GREEN_HI: '#69ff9a',
    YELLOW: '#ffd740',
    ORANGE: '#ff6d00',
    TEAL: '#1de9b6',
    WHITE: '#f5f5ff',
    DIM: '#6e8898',
    DARK: '#080818',
};

// Helper to convert hex to Phaser-friendly 0x number
export function hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
}
