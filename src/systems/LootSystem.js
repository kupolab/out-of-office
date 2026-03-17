import { Constants } from '../utils/Constants.js';
import { Palette } from '../utils/Palette.js';

export const PowerupType = {
    COFFEE: 'coffee',
    HEADPHONES: 'headphones',
    OOO: 'ooo',
    AGENDA: 'agenda',
    DND: 'dnd',
    ADVIL: 'advil',
};

const DESK_LOOT_TABLE = [
    { weight: 55, result: null, message: "Just Dave's lunch. Again." },
    { weight: 25, result: PowerupType.COFFEE, message: "Found coffee!" },
    { weight: 12, result: 'uncommon', message: null },
    { weight: 5, result: 'rare', message: null },
    { weight: 3, result: 'trap', message: "IT'S A REPLY-ALL!" },
];

const UNCOMMON_POWERUPS = [PowerupType.HEADPHONES, PowerupType.DND];
const RARE_POWERUPS = [PowerupType.OOO, PowerupType.AGENDA];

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
                    return { type: 'nothing', message: entry.message };
                }
                if (entry.result === PowerupType.COFFEE) {
                    return { type: 'powerup', powerup: PowerupType.COFFEE, message: entry.message };
                }
                if (entry.result === 'uncommon') {
                    const p = UNCOMMON_POWERUPS[Math.floor(Math.random() * UNCOMMON_POWERUPS.length)];
                    return { type: 'powerup', powerup: p, message: `Found ${p}!` };
                }
                if (entry.result === 'rare') {
                    let pool = [...RARE_POWERUPS];
                    if (this.floor >= 3) pool.push(PowerupType.ADVIL);
                    const p = pool[Math.floor(Math.random() * pool.length)];
                    return { type: 'powerup', powerup: p, message: `Found ${p}!` };
                }
                if (entry.result === 'trap') {
                    return { type: 'trap', message: entry.message };
                }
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

        return { success: true, powerup, cost: Constants.VENDING_COST, message: `Got ${powerup}!` };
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
