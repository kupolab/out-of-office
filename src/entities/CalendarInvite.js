import { Constants } from '../utils/Constants.js';

export class CalendarInvite {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'calendar');
        this.sprite.setSize(16, 16);
        this.sprite.setOffset(3, 3);
        this.sprite.setDepth(5);
        this.sprite.setBounce(1);

        this.aggro = false;
        this.wanderTimer = 0;
        this.wanderDirX = 0;
        this.wanderDirY = 0;
        this.proximityEntered = false;
        this.stunned = false;
        this.stunnedUntil = 0;

        // Glow effect
        this.glow = scene.add.circle(x, y, 16, 0xff1744, 0).setDepth(4);
    }

    update(time, delta, playerX, playerY) {
        if (this.stunned && time < this.stunnedUntil) {
            this.sprite.setVelocity(0, 0);
            this.glow.setPosition(this.sprite.x, this.sprite.y);
            return;
        }
        this.stunned = false;

        const dx = playerX - this.sprite.x;
        const dy = playerY - this.sprite.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < Constants.CAL_AGGRO_RANGE) {
            // Chase
            if (!this.aggro) {
                this.aggro = true;
                this.sprite.setTexture('calendar_aggro');
            }
            const speed = Constants.CAL_CHASE_SPEED;
            const nx = dx / dist;
            const ny = dy / dist;
            this.sprite.setVelocity(nx * speed, ny * speed);
            this.glow.setAlpha(0.15 + Math.sin(time / 200) * 0.1);

            // Track proximity for quota
            this.proximityEntered = true;
        } else {
            if (this.aggro) {
                this.aggro = false;
                this.sprite.setTexture('calendar');
            }
            this.glow.setAlpha(0);

            // Wander
            this.wanderTimer -= delta;
            if (this.wanderTimer <= 0) {
                const angle = Math.random() * Math.PI * 2;
                this.wanderDirX = Math.cos(angle);
                this.wanderDirY = Math.sin(angle);
                this.wanderTimer = 1000 + Math.random() * 2000;
            }
            this.sprite.setVelocity(
                this.wanderDirX * Constants.CAL_WANDER_SPEED,
                this.wanderDirY * Constants.CAL_WANDER_SPEED
            );
        }

        this.glow.setPosition(this.sprite.x, this.sprite.y);
    }

    stun(duration, time) {
        this.stunned = true;
        this.stunnedUntil = time + duration;
        this.sprite.setTint(0x888888);
        this.scene.time.delayedCall(duration, () => {
            if (this.sprite.active) this.sprite.clearTint();
        });
    }

    destroy() {
        this.glow.destroy();
        this.sprite.destroy();
    }
}
