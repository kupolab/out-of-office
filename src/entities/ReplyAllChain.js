import { Constants } from '../utils/Constants.js';

export class ReplyAllChain {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'replyall');
        this.sprite.setSize(14, 14);
        this.sprite.setOffset(3, 3);
        this.sprite.setDepth(5);
        this.sprite.setBounce(1);
        this.sprite.setCollideWorldBounds(true);

        this.stunned = false;
        this.stunnedUntil = 0;

        // Random initial direction
        const angle = Math.random() * Math.PI * 2;
        this.sprite.setVelocity(
            Math.cos(angle) * Constants.REPLY_SPEED,
            Math.sin(angle) * Constants.REPLY_SPEED
        );
    }

    update(time, delta) {
        if (this.stunned && time < this.stunnedUntil) {
            this.sprite.setVelocity(0, 0);
            return;
        }

        if (this.stunned) {
            this.stunned = false;
            const angle = Math.random() * Math.PI * 2;
            this.sprite.setVelocity(
                Math.cos(angle) * Constants.REPLY_SPEED,
                Math.sin(angle) * Constants.REPLY_SPEED
            );
        }

        // Maintain speed after bouncing
        const vx = this.sprite.body.velocity.x;
        const vy = this.sprite.body.velocity.y;
        const speed = Math.sqrt(vx * vx + vy * vy);
        if (speed > 0 && Math.abs(speed - Constants.REPLY_SPEED) > 5) {
            const scale = Constants.REPLY_SPEED / speed;
            this.sprite.setVelocity(vx * scale, vy * scale);
        }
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
        this.sprite.destroy();
    }
}
