import { Constants } from '../utils/Constants.js';
import { Palette } from '../utils/Palette.js';

export const PowerupType = {
    COFFEE: 'coffee',
    HEADPHONES: 'headphones',
    OOO: 'ooo',
    AGENDA: 'agenda',
    DND: 'dnd',
    ADVIL: 'advil',
    STAPLER: 'stapler',
};

const DESK_JUNK = [
    "Just Dave's lunch. Again.",
    "A passive-aggressive Post-it.",
    "Someone's 2019 goals. Unfinished.",
    "A pen that doesn't work.",
    "Three broken chargers.",
    "An HR complaint... about you.",
    "A stapler with no staples.",
    "Crumbs. So many crumbs.",
    "A motivational cat poster.",
    "A mug that says 'I Hate Mondays'.",
    "Expired coupons for team building.",
    "A sticky note: 'PLEASE DO NOT TOUCH'",
    "Someone's secret candy stash (empty).",
    "A single sock. Why?",
    "Last quarter's TPS reports.",
    "A 47-slide deck titled 'Quick Update'.",
    "A mousepad from a 2014 conference.",
    "A drawer full of ketchup packets.",
    "Somebody's LinkedIn headshot printout.",
    "A resignation letter. Unsigned.",
    "An 'Employee of the Month' frame. Empty.",
    "A printout of the Wi-Fi password. Wrong.",
    "Someone's Wordle streak on a napkin.",
    "A plant. It's plastic. And dusty.",
    "A yogurt from... March. Which March?",
    "Seventeen identical blue pens.",
    "A fortune cookie: 'Escape is futile.'",
    "Someone's kids drew on the keyboard.",
    "An Outlook invite to a meeting about meetings.",
    "A 'hang in there' poster. Ironic.",
    "A printout: 'Thrilled to announce...'",
    "A note: 'Let's circle back on this.'",
    "A LinkedIn post about hustle culture.",
    "A draft post: 'I fired my best employee. Here's why.'",
    "A sticky: 'Grateful. Humbled. Excited.'",
    "'Agree?' written 47 times on a napkin.",
    "A viral post about crying in a Uber.",
    "A note: 'Thoughts? #OpenToWork'",
    "A printed tweet: 'My 5AM routine changed my life.'",
    "Someone's 'CEO at age 12' origin story.",
    "A manifesto titled 'Synergy Is My Passion'.",
    "A self-published book: 'Disrupt Your Inbox'.",
    "A vision board. It's just money clip art.",
    "A motivational quote. It's from a Minion.",
    "A draft: 'Hot take: meetings are actually good.'",
];

const DESK_LOOT_TABLE = [
    { weight: 30, result: null },
    { weight: 20, result: PowerupType.COFFEE },
    { weight: 28, result: PowerupType.STAPLER },
    { weight: 12, result: 'uncommon', message: null },
    { weight: 7, result: 'rare', message: null },
    { weight: 3, result: 'trap', message: "IT'S A REPLY-ALL!" },
];

const UNCOMMON_POWERUPS = [PowerupType.HEADPHONES, PowerupType.DND];
const RARE_POWERUPS = [PowerupType.OOO, PowerupType.AGENDA];

const POWERUP_NAMES = {
    [PowerupType.COFFEE]: 'Coffee',
    [PowerupType.HEADPHONES]: 'Headphones',
    [PowerupType.OOO]: 'Out of Office',
    [PowerupType.AGENDA]: 'Agenda',
    [PowerupType.DND]: 'Do Not Disturb',
    [PowerupType.ADVIL]: 'Advil',
    [PowerupType.STAPLER]: 'Stapler Ammo',
};

export class LootSystem {
    constructor(scene, floor) {
        this.scene = scene;
        this.floor = floor;
        this.pickups = [];
        this.tokens = [];
    }

    spawnCoffeeAt(x, y) {
        const coffee = this.scene.physics.add.sprite(x, y, 'coffee');
        coffee.setDepth(4);
        coffee.powerupType = PowerupType.COFFEE;
        coffee.bobBase = y;

        // Bobbing animation
        this.scene.tweens.add({
            targets: coffee,
            y: y - 4,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        this.pickups.push(coffee);
        return coffee;
    }

    spawnPowerupAt(x, y, type) {
        const textureMap = {
            [PowerupType.COFFEE]: 'coffee',
            [PowerupType.HEADPHONES]: 'headphones',
            [PowerupType.OOO]: 'ooo',
            [PowerupType.AGENDA]: 'agenda',
            [PowerupType.DND]: 'dnd',
            [PowerupType.ADVIL]: 'advil',
            [PowerupType.STAPLER]: 'stapler',
        };

        const sprite = this.scene.physics.add.sprite(x, y, textureMap[type] || 'coffee');
        sprite.setDepth(4);
        sprite.powerupType = type;

        this.scene.tweens.add({
            targets: sprite,
            y: y - 3,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        this.pickups.push(sprite);
        return sprite;
    }

    spawnTokenAt(x, y) {
        const token = this.scene.physics.add.sprite(x, y, 'token');
        token.setDepth(4);

        this.scene.tweens.add({
            targets: token,
            y: y - 3,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        this.tokens.push(token);
        return token;
    }

    searchDesk(deskData) {
        if (deskData.searched) return { type: 'already_searched', message: 'Already searched.' };
        deskData.searched = true;

        const roll = Math.random() * 100;
        let cumulative = 0;

        for (const entry of DESK_LOOT_TABLE) {
            cumulative += entry.weight;
            if (roll < cumulative) {
                if (entry.result === null) {
                    const msg = DESK_JUNK[Math.floor(Math.random() * DESK_JUNK.length)];
                    return { type: 'nothing', message: msg };
                }
                if (entry.result === 'trap') {
                    return { type: 'trap', message: entry.message };
                }
                if (entry.result === 'uncommon') {
                    const p = UNCOMMON_POWERUPS[Math.floor(Math.random() * UNCOMMON_POWERUPS.length)];
                    return { type: 'powerup', powerup: p, message: `Found ${POWERUP_NAMES[p]}!` };
                }
                if (entry.result === 'rare') {
                    let pool = [...RARE_POWERUPS];
                    if (this.floor >= 3) pool.push(PowerupType.ADVIL);
                    const p = pool[Math.floor(Math.random() * pool.length)];
                    return { type: 'powerup', powerup: p, message: `Found ${POWERUP_NAMES[p]}!` };
                }
                // Direct powerup (coffee, stapler, etc.)
                const name = POWERUP_NAMES[entry.result] || entry.result;
                return { type: 'powerup', powerup: entry.result, message: `Found ${name}!` };
            }
        }

        return { type: 'nothing', message: "Nothing here." };
    }

    vendingMachine(tokens) {
        if (tokens < Constants.VENDING_COST) {
            return { success: false, message: `Need ${Constants.VENDING_COST} tokens (have ${tokens})` };
        }

        // Weighted toward uncommons
        const roll = Math.random();
        let powerup;
        if (roll < 0.3) {
            powerup = PowerupType.COFFEE;
        } else if (roll < 0.75) {
            powerup = UNCOMMON_POWERUPS[Math.floor(Math.random() * UNCOMMON_POWERUPS.length)];
        } else {
            let pool = [...RARE_POWERUPS];
            if (this.floor >= 3) pool.push(PowerupType.ADVIL);
            powerup = pool[Math.floor(Math.random() * pool.length)];
        }

        return { success: true, powerup, cost: Constants.VENDING_COST, message: `Got ${POWERUP_NAMES[powerup]}!` };
    }

    spawnInitialLoot(lootPoints) {
        for (const point of lootPoints) {
            if (Math.random() < 0.6) {
                const pos = { x: point.x * Constants.TILE_SIZE + Constants.TILE_SIZE / 2,
                              y: point.y * Constants.TILE_SIZE + Constants.TILE_SIZE / 2 };
                this.spawnCoffeeAt(pos.x, pos.y);
            }
        }
    }

    destroyAll() {
        for (const p of this.pickups) {
            if (p.active) p.destroy();
        }
        for (const t of this.tokens) {
            if (t.active) t.destroy();
        }
        this.pickups = [];
        this.tokens = [];
    }
}
