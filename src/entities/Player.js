import { Constants } from '../utils/Constants.js';

export class Player {
    constructor(scene, x, y, avatarKey) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, avatarKey || 'player_0');
        this.sprite.setSize(12, 12);
        this.sprite.setOffset(3, 16);
        this.sprite.setDepth(10);
        this.sprite.setCollideWorldBounds(true);

        // State
        this.sanity = Constants.SANITY_MAX;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.speedMultiplier = 1;
        this.slowedUntil = 0;

        // Powerup states
        this.headphonesUntil = 0;
        this.oooUntil = 0;
        this.dndUntil = 0;

        // Stapler
        this.staplerAmmo = Constants.STAPLER_START_AMMO;
        this.lastFireTime = 0;
        this.facingX = 0;
        this.facingY = 1; // default facing down

        // Stats
        this.coffeesConsumed = 0;

        // Input
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.wasd = {
            up: scene.input.keyboard.addKey('W'),
            down: scene.input.keyboard.addKey('S'),
            left: scene.input.keyboard.addKey('A'),
            right: scene.input.keyboard.addKey('D'),
        };
        this.interactKey = scene.input.keyboard.addKey('E');
    }

    update(time, delta) {
        const dt = delta / 1000;
        const now = time;

        // Check invincibility
        if (this.invincible && now > this.invincibleTimer) {
            this.invincible = false;
            this.sprite.setAlpha(1);
        }

        // Calculate speed
        let speed = Constants.PLAYER_SPEED;

        // Slowed debuff
        if (now < this.slowedUntil) {
            speed *= (1 - Constants.SYNERGY_SLOW_FACTOR);
        }

        // Headphones boost
        if (now < this.headphonesUntil) {
            speed += Constants.HEADPHONES_SPEED_BOOST;
        }

        // Movement
        let vx = 0, vy = 0;
        if (this.cursors.left.isDown || this.wasd.left.isDown) vx = -1;
        if (this.cursors.right.isDown || this.wasd.right.isDown) vx = 1;
        if (this.cursors.up.isDown || this.wasd.up.isDown) vy = -1;
        if (this.cursors.down.isDown || this.wasd.down.isDown) vy = 1;

        // Normalize diagonal
        if (vx !== 0 && vy !== 0) {
            const norm = Math.SQRT1_2;
            vx *= norm;
            vy *= norm;
        }

        // Track facing direction
        if (vx !== 0 || vy !== 0) {
            this.facingX = vx > 0 ? 1 : vx < 0 ? -1 : 0;
            this.facingY = vy > 0 ? 1 : vy < 0 ? -1 : 0;
        }

        this.sprite.setVelocity(vx * speed, vy * speed);

        // Invincibility flash
        if (this.invincible) {
            this.sprite.setAlpha(Math.sin(now / 50) > 0 ? 0.4 : 1);
        }
    }

    takeDamage(amount, time) {
        if (this.invincible || time < this.oooUntil) return false;

        this.sanity = Math.max(0, this.sanity - amount);
        this.invincible = true;
        this.invincibleTimer = time + Constants.INVINCIBILITY_DURATION;
        return true;
    }

    heal(amount) {
        this.sanity = Math.min(Constants.SANITY_MAX, this.sanity + amount);
    }

    applySlow(time) {
        this.slowedUntil = time + Constants.SYNERGY_SLOW_DURATION;
    }

    isOOOActive(time) {
        return time < this.oooUntil;
    }

    isHeadphonesActive(time) {
        return time < this.headphonesUntil;
    }

    isDNDActive(time) {
        return time < this.dndUntil;
    }

    get x() { return this.sprite.x; }
    get y() { return this.sprite.y; }
}
