import { Constants } from '../utils/Constants.js';
import { Palette } from '../utils/Palette.js';

export class SynergyGuy {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'synergyguy');
        this.sprite.setSize(14, 14);
        this.sprite.setOffset(3, 14);
        this.sprite.setDepth(5);

        this.stunned = false;
        this.stunnedUntil = 0;
        this.proximityEntered = false;
    }

    update(time, delta, playerX, playerY) {
        if (this.stunned && time < this.stunnedUntil) {
            this.sprite.setVelocity(0, 0);
            return;
        }
        this.stunned = false;

        // Always seek player
        const dx = playerX - this.sprite.x;
        const dy = playerY - this.sprite.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 10) {
            const nx = dx / dist;
            const ny = dy / dist;
            this.sprite.setVelocity(nx * Constants.SYNERGY_SPEED, ny * Constants.SYNERGY_SPEED);
        } else {
            this.sprite.setVelocity(0, 0);
        }

        // Track proximity
        if (dist < 150) {
            this.proximityEntered = true;
        }
    }

    showSynergyPopup() {
        const text = this.scene.add.text(this.sprite.x, this.sprite.y - 20, 'SYNERGY!', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.YELLOW,
        }).setOrigin(0.5).setDepth(20);

        this.scene.tweens.add({
            targets: text,
            y: text.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => text.destroy()
        });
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
