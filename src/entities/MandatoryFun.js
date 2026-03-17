import { Constants } from '../utils/Constants.js';
import { Palette, hexToNum } from '../utils/Palette.js';

export class MandatoryFun {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'boss');
        this.sprite.setSize(36, 36);
        this.sprite.setOffset(6, 12);
        this.sprite.setDepth(5);

        this.maxHP = 200;
        this.hp = this.maxHP;
        this.phase = 1;
        this.spawnTimer = 0;
        this.pulseTimer = 0;
        this.speed = 35;
        this.defeated = false;

        // Phase thresholds
        this.phase2Threshold = this.maxHP * 0.5;
    }

    update(time, delta, playerX, playerY) {
        if (this.defeated) return;

        const dt = delta / 1000;

        // Move toward player slowly
        const dx = playerX - this.sprite.x;
        const dy = playerY - this.sprite.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 30) {
            const nx = dx / dist;
            const ny = dy / dist;
            this.sprite.setVelocity(nx * this.speed, ny * this.speed);
        } else {
            this.sprite.setVelocity(0, 0);
        }

        // Phase check
        if (this.hp <= this.phase2Threshold && this.phase === 1) {
            this.phase = 2;
            this.speed = 50;
            this.sprite.setTint(0xff4444);
        }

        // Spawn timers — limited to max 4 minions alive at once
        this.spawnTimer -= delta;
        if (this.spawnTimer <= 0) {
            const count = this.phase === 1 ? 1 : 2;
            const interval = this.phase === 1 ? 12000 : 8000;
            this.spawnTimer = interval;
            const activeMinions = this.scene.spawner.getActiveEnemies().length;
            if (activeMinions < 4) {
                this.scene.spawnBossMinions(Math.min(count, 4 - activeMinions));
            }
        }

        // Phase 2 pulse
        if (this.phase === 2) {
            this.pulseTimer -= delta;
            if (this.pulseTimer <= 0) {
                this.pulseTimer = 12000;
                this.doPulse();
            }
        }
    }

    doPulse() {
        // Expanding ring of damage
        const ring = this.scene.add.circle(this.sprite.x, this.sprite.y, 10, hexToNum(Palette.CAL_RED), 0.4);
        ring.setDepth(15);

        this.scene.tweens.add({
            targets: ring,
            radius: 200,
            alpha: 0,
            duration: 1500,
            onUpdate: () => {
                ring.setRadius(ring.radius);
                // Check player distance
                const dx = this.scene.player.x - this.sprite.x;
                const dy = this.scene.player.y - this.sprite.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (Math.abs(dist - ring.radius) < 15) {
                    this.scene.player.takeDamage(Constants.BOSS_DAMAGE, this.scene.time.now);
                }
            },
            onComplete: () => ring.destroy()
        });
    }

    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
        // Flash white
        this.sprite.setTintFill(0xffffff);
        this.scene.time.delayedCall(100, () => {
            if (this.sprite.active) {
                this.sprite.clearTint();
                if (this.phase === 2) this.sprite.setTint(0xff4444);
            }
        });

        if (this.hp <= 0) {
            this.defeated = true;
            this.sprite.setVelocity(0, 0);
        }
        return this.hp <= 0;
    }

    get hpPercent() {
        return this.hp / this.maxHP;
    }

    destroy() {
        this.sprite.destroy();
    }
}
