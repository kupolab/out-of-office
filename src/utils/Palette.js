// Color palette — all hex values used throughout the game
export const Palette = {
    // Floor — warm grey-brown (carpet feel)
    FLOOR_A: '#3d3832',
    FLOOR_B: '#403b34',
    FLOOR_HI: '#4a443c',

    // Walls — cool dark blue-grey (clear contrast with warm floors)
    WALL_DARK: '#0e0e1a',
    WALL_MID: '#181828',
    WALL_TOP: '#2a2a44',
    WALL_HI: '#4a4a6e',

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

    // Desk
    DESK_1: '#4e342e',
    DESK_2: '#5d4037',
    DESK_HI: '#8d6e63',
    SCREEN: '#0a1628',
    SCR_GLOW: '#0d2a52',
    SCR_BRT: '#1565c0',
    SCR_HI: '#42a5f5',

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
    DIM: '#546e7a',
    DARK: '#050510',
};

// Helper to convert hex to Phaser-friendly 0x number
export function hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
}
