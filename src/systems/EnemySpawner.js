import { CalendarInvite } from '../entities/CalendarInvite.js';
import { ReplyAllChain } from '../entities/ReplyAllChain.js';
import { SynergyGuy } from '../entities/SynergyGuy.js';
import { Constants } from '../utils/Constants.js';

export class EnemySpawner {
    constructor(scene, floor, mapGen) {
        this.scene = scene;
        this.floor = floor;
        this.mapGen = mapGen;
        this.enemies = [];
    }

    spawnInitial() {
        const zones = this.mapGen.enemySpawnZones;
        const floor = this.floor;

        for (const zone of zones) {
            const room = zone.room;
            const rw = room.x2 - room.x1;
            const rh = room.y2 - room.y1;

            // Calendar Invites on all floors (50% chance per room, max 1)
            const calCount = Math.random() < 0.5 ? 1 : 0;
            for (let i = 0; i < calCount; i++) {
                const tx = room.x1 + 1 + Math.floor(Math.random() * (rw - 1));
                const ty = room.y1 + 1 + Math.floor(Math.random() * (rh - 1));
                if (this.mapGen.map[ty][tx] === Constants.TILE_FLOOR) {
                    const pos = this.mapGen.tileToWorld(tx, ty);
                    this.enemies.push(new CalendarInvite(this.scene, pos.x, pos.y));
                }
            }

            // Reply-All on floor 2+ (25% chance per room)
            if (floor >= 2 && Math.random() < 0.25) {
                const tx = room.x1 + 1 + Math.floor(Math.random() * (rw - 1));
                const ty = room.y1 + 1 + Math.floor(Math.random() * (rh - 1));
                if (this.mapGen.map[ty][tx] === Constants.TILE_FLOOR) {
                    const pos = this.mapGen.tileToWorld(tx, ty);
                    this.enemies.push(new ReplyAllChain(this.scene, pos.x, pos.y));
                }
            }

            // Synergy Guy on floor 3+
            if (floor >= 3 && Math.random() < 0.4) {
                const tx = room.x1 + 1 + Math.floor(Math.random() * (rw - 1));
                const ty = room.y1 + 1 + Math.floor(Math.random() * (rh - 1));
                if (this.mapGen.map[ty][tx] === Constants.TILE_FLOOR) {
                    const pos = this.mapGen.tileToWorld(tx, ty);
                    this.enemies.push(new SynergyGuy(this.scene, pos.x, pos.y));
                }
            }
        }
    }

    spawnReplyAllAt(x, y) {
        const enemy = new ReplyAllChain(this.scene, x, y);
        this.enemies.push(enemy);
        return enemy;
    }

    spawnCalendarAt(x, y) {
        const enemy = new CalendarInvite(this.scene, x, y);
        this.enemies.push(enemy);
        return enemy;
    }

    update(time, delta, playerX, playerY) {
        for (const enemy of this.enemies) {
            if (enemy.sprite && enemy.sprite.active) {
                if (enemy instanceof CalendarInvite) {
                    enemy.update(time, delta, playerX, playerY);
                } else if (enemy instanceof ReplyAllChain) {
                    enemy.update(time, delta);
                } else if (enemy instanceof SynergyGuy) {
                    enemy.update(time, delta, playerX, playerY);
                }
            }
        }
    }

    stunAll(duration, time) {
        for (const enemy of this.enemies) {
            if (enemy.sprite && enemy.sprite.active) {
                enemy.stun(duration, time);
            }
        }
    }

    destroyAll() {
        for (const enemy of this.enemies) {
            enemy.destroy();
        }
        this.enemies = [];
    }

    getActiveEnemies() {
        return this.enemies.filter(e => e.sprite && e.sprite.active);
    }
}
