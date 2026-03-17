export const Constants = {
    // Canvas / world
    GAME_WIDTH: 800,
    GAME_HEIGHT: 600,
    TILE_SIZE: 20,
    MAP_COLS: 40,
    MAP_ROWS: 30,

    // Grid for room generation
    GRID_COLS: 5,
    GRID_ROWS: 4,
    ROOM_FILL_RATE: 0.6,

    // Player
    PLAYER_SPEED: 180,
    PLAYER_WIDTH: 18,
    PLAYER_HEIGHT: 28,
    INVINCIBILITY_DURATION: 1800, // ms

    // Enemies
    CAL_WANDER_SPEED: 35,
    CAL_CHASE_SPEED: 45,
    CAL_AGGRO_RANGE: 90,
    CAL_DAMAGE: 10,

    REPLY_SPEED: 130,
    REPLY_DAMAGE: 10,

    SYNERGY_SPEED: 45,
    SYNERGY_DAMAGE: 8,
    SYNERGY_SLOW_FACTOR: 0.4,
    SYNERGY_SLOW_DURATION: 3000,

    BOSS_DAMAGE: 25,

    // Stapler
    STAPLER_SPEED: 300,
    STAPLER_DAMAGE: 50, // one-shots normal enemies
    STAPLER_LIFETIME: 800, // ms before it disappears
    STAPLER_COOLDOWN: 300, // ms between shots
    STAPLER_START_AMMO: 10,

    // Sanity
    SANITY_MAX: 100,
    SANITY_DRAIN_BASE: 0.5, // per second
    SANITY_DRAIN_INCREASE: 0.2, // per floor
    SANITY_LOW_THRESHOLD: 0.25,

    // Powerups
    COFFEE_HEAL: 30,
    HEADPHONES_SPEED_BOOST: 60,
    HEADPHONES_DURATION: 6000,
    OOO_DURATION: 4000,
    AGENDA_DURATION: 6000,
    DND_DURATION: 8000,
    ADVIL_HEAL: 100,

    // Loot
    TOKEN_DROP_RATE: 0.3,
    VENDING_COST: 3,
    VENDING_MAX_USES: 3,
    DESK_INTERACT_RANGE: 32,

    // Floor quotas
    FLOOR_QUOTAS: [4, 6, 8],
    TOTAL_FLOORS: 4,

    // Scoring
    SCORE_PER_SECOND: 10,
    SCORE_FLOOR_COMPLETE: 500,
    SCORE_COFFEE: 200,
    SCORE_TOKEN: 50,

    // Camera
    CAMERA_LERP: 0.1,

    // Transition
    TRANSITION_DURATION: 5000,

    // Tile types
    TILE_FLOOR: 0,
    TILE_WALL: 1,
    TILE_DESK: 2,
    TILE_VENDING: 3,
    TILE_ELEVATOR: 4,

    // localStorage key
    HIGH_SCORE_KEY: 'officeDungeon_highScore',
};
