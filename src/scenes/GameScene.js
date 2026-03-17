import { Constants } from '../utils/Constants.js';
import { Palette, hexToNum } from '../utils/Palette.js';
import { MapGenerator } from '../systems/MapGenerator.js';
import { EnemySpawner } from '../systems/EnemySpawner.js';
import { LootSystem, PowerupType } from '../systems/LootSystem.js';
import { Player } from '../entities/Player.js';
import { MandatoryFun } from '../entities/MandatoryFun.js';
import { CalendarInvite } from '../entities/CalendarInvite.js';
import { ReplyAllChain } from '../entities/ReplyAllChain.js';
import { SynergyGuy } from '../entities/SynergyGuy.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.floor = data.floor || 1;
        this.score = data.score || 0;
        this.tokenCount = data.tokens || 0;
        this.coffeesConsumed = data.coffeesConsumed || 0;
        this.enemiesEncountered = data.enemiesEncountered || 0;
        this.vendingUses = 0;
        this.enemyQuota = 0;
        this.elevatorUnlocked = false;
        this.isBossFloor = (this.floor === Constants.TOTAL_FLOORS);
        this.isEndless = data.endless || false;
        this.lastDamageSource = 'passive';
        this.initialStaplerAmmo = data.staplerAmmo !== undefined ? data.staplerAmmo : Constants.STAPLER_START_AMMO;
        this.avatar = data.avatar || 'player_0';
    }

    create() {
        // World bounds
        const worldW = Constants.MAP_COLS * Constants.TILE_SIZE;
        const worldH = Constants.MAP_ROWS * Constants.TILE_SIZE;
        this.physics.world.setBounds(0, 0, worldW, worldH);

        // Generate map
        this.mapGen = new MapGenerator(this.floor).generate();

        // Render map
        this.wallGroup = this.physics.add.staticGroup();
        this.deskGroup = this.physics.add.staticGroup();
        this.renderMap();

        // Place decorations
        this.placeDecorations();

        // Place elevator
        this.placeElevator();

        // Player
        const spawnPos = this.mapGen.tileToWorld(this.mapGen.spawnPoint.x, this.mapGen.spawnPoint.y);
        this.player = new Player(this, spawnPos.x, spawnPos.y, this.avatar);
        // On boss floor, guarantee at least 5 ammo so the fight is winnable
        this.player.staplerAmmo = this.isBossFloor
            ? Math.max(this.initialStaplerAmmo, Constants.STAPLER_START_AMMO)
            : this.initialStaplerAmmo;
        this.physics.add.collider(this.player.sprite, this.wallGroup);
        this.physics.add.collider(this.player.sprite, this.deskGroup);

        // Camera
        this.cameras.main.setBounds(0, 0, worldW, worldH);
        this.cameras.main.startFollow(this.player.sprite, true, Constants.CAMERA_LERP, Constants.CAMERA_LERP);

        // Enemy spawner
        this.spawner = new EnemySpawner(this, this.floor, this.mapGen);

        // Boss or normal enemies
        this.boss = null;
        if (this.isBossFloor && !this.isEndless) {
            this.spawnBoss();
        } else {
            this.spawner.spawnInitial();
            // Add wall collisions for enemies
            for (const enemy of this.spawner.enemies) {
                this.physics.add.collider(enemy.sprite, this.wallGroup);
                this.physics.add.collider(enemy.sprite, this.deskGroup);
            }
        }

        // Loot
        this.lootSystem = new LootSystem(this, this.floor);
        this.lootSystem.spawnInitialLoot(this.mapGen.lootSpawnPoints);

        // Setup overlaps
        this.setupOverlaps();

        // Quota — capped to actual enemy count so the elevator is always reachable
        const quotaIdx = Math.min(this.floor - 1, Constants.FLOOR_QUOTAS.length - 1);
        this.quotaTarget = this.isBossFloor && !this.isEndless ? 0 : Constants.FLOOR_QUOTAS[quotaIdx];
        if (this.isEndless) {
            this.quotaTarget = Constants.FLOOR_QUOTAS[2] + (this.floor - 4) * 4;
        }
        const enemyCount = this.spawner.enemies.length;
        if (enemyCount > 0 && this.quotaTarget > enemyCount) {
            this.quotaTarget = enemyCount;
        }

        // Scoring timer
        this.scoreTimer = 0;

        // Sanity drain
        this.sanityDrainRate = Constants.SANITY_DRAIN_BASE + (this.floor - 1) * Constants.SANITY_DRAIN_INCREASE;

        // Interaction prompt
        this.interactPrompt = this.add.text(0, 0, '[E] Search', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.WHITE,
            backgroundColor: 'rgba(0,0,0,0.7)',
            padding: { x: 4, y: 2 },
        }).setOrigin(0.5).setDepth(20).setVisible(false);

        // Desk search result popup
        this.searchPopup = null;

        // Launch HUD
        this.scene.launch('HUDScene', { gameScene: this });

        // Low sanity effects
        this.desatFilter = null;
        this.vignette = null;
        this.setupLowSanityEffects();

        // Interaction state
        this.nearDesk = null;
        this.nearVending = false;

        // Stapler system
        this.staplerKey = this.input.keyboard.addKey('SPACE');
        this.staplerProjectiles = [];
        this.enemiesDefeated = 0;
    }

    renderMap() {
        for (let y = 0; y < this.mapGen.rows; y++) {
            for (let x = 0; x < this.mapGen.cols; x++) {
                const tile = this.mapGen.map[y][x];
                const wx = x * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
                const wy = y * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;

                if (tile === Constants.TILE_WALL) {
                    const wall = this.add.image(wx, wy, 'wall');
                    this.wallGroup.add(wall);
                    wall.body.setSize(Constants.TILE_SIZE, Constants.TILE_SIZE);
                    wall.body.setOffset(
                        (wall.width - Constants.TILE_SIZE) / 2,
                        (wall.height - Constants.TILE_SIZE) / 2
                    );
                } else if (tile === Constants.TILE_FLOOR || tile === Constants.TILE_ELEVATOR) {
                    const key = (x + y) % 2 === 0 ? 'floor_a' : 'floor_b';
                    this.add.image(wx, wy, key).setDepth(0);
                } else if (tile === Constants.TILE_DESK) {
                    // Floor under desk
                    const key = (x + y) % 2 === 0 ? 'floor_a' : 'floor_b';
                    this.add.image(wx, wy, key).setDepth(0);
                    // Desk sprite
                    const desk = this.physics.add.staticImage(wx, wy, 'desk');
                    desk.setDepth(3);
                    desk.body.setSize(Constants.TILE_SIZE, Constants.TILE_SIZE);
                    desk.body.setOffset(
                        (desk.width - Constants.TILE_SIZE) / 2,
                        (desk.height - Constants.TILE_SIZE) / 2
                    );
                    this.deskGroup.add(desk);
                } else if (tile === Constants.TILE_VENDING) {
                    const key = (x + y) % 2 === 0 ? 'floor_a' : 'floor_b';
                    this.add.image(wx, wy, key).setDepth(0);
                    const vm = this.physics.add.staticImage(wx, wy, 'vending');
                    vm.setDepth(3);
                    vm.body.setSize(Constants.TILE_SIZE, Constants.TILE_SIZE);
                    vm.body.setOffset(
                        (vm.width - Constants.TILE_SIZE) / 2,
                        (vm.height - Constants.TILE_SIZE) / 2
                    );
                    this.deskGroup.add(vm);
                    vm.isVending = true;
                }
            }
        }
    }

    placeDecorations() {
        // Plants (purely decorative, no collision)
        for (const pos of this.mapGen.plantPositions) {
            const wx = pos.x * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
            const wy = pos.y * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
            const plant = this.add.image(wx, wy, 'plant').setDepth(3);
            // Gentle sway animation
            this.tweens.add({
                targets: plant,
                angle: 3,
                duration: 2000 + Math.random() * 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
        }

        // Watercoolers (decorative, no collision)
        for (const pos of this.mapGen.watercoolerPositions) {
            const wx = pos.x * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
            const wy = pos.y * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
            this.add.image(wx, wy, 'watercooler').setDepth(3);
        }
    }

    placeElevator() {
        const ep = this.mapGen.elevatorPos;
        const wx = ep.x * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;
        const wy = ep.y * Constants.TILE_SIZE + Constants.TILE_SIZE / 2;

        this.elevatorSprite = this.physics.add.staticImage(wx, wy, 'elevator_locked');
        this.elevatorSprite.setDepth(2);

        // EXIT sign above
        this.exitSign = this.add.image(wx, wy - 28, 'exitsign');
        this.exitSign.setDepth(2);

        // Add "EXIT" text on the sign
        this.add.text(wx - 10, wy - 29, 'EXIT', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.EXIT_TXT,
        }).setOrigin(0.5).setDepth(3);

        this.add.text(wx + 16, wy - 29, '\u2192', {
            fontSize: '10px',
            color: Palette.EXIT_TXT,
        }).setOrigin(0.5).setDepth(3);
    }

    spawnBoss() {
        // Find largest room for boss
        let bigRoom = this.mapGen.rooms[this.mapGen.rooms.length - 1];
        for (const room of this.mapGen.rooms) {
            const area = (room.x2 - room.x1) * (room.y2 - room.y1);
            const bigArea = (bigRoom.x2 - bigRoom.x1) * (bigRoom.y2 - bigRoom.y1);
            if (area > bigArea && room !== this.mapGen.rooms[0]) {
                bigRoom = room;
            }
        }

        const pos = this.mapGen.tileToWorld(bigRoom.cx, bigRoom.cy);
        this.boss = new MandatoryFun(this, pos.x, pos.y);
        this.physics.add.collider(this.boss.sprite, this.wallGroup);
    }

    spawnBossMinions(count) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 60 + Math.random() * 40;
            const x = this.boss.sprite.x + Math.cos(angle) * dist;
            const y = this.boss.sprite.y + Math.sin(angle) * dist;
            const enemy = this.spawner.spawnCalendarAt(x, y);
            this.physics.add.collider(enemy.sprite, this.wallGroup);
            this.physics.add.collider(enemy.sprite, this.deskGroup);
            this.setupEnemyOverlap(enemy);
        }
    }

    setupOverlaps() {
        // Pickup overlaps
        for (const pickup of this.lootSystem.pickups) {
            this.physics.add.overlap(this.player.sprite, pickup, () => this.collectPickup(pickup));
        }
        for (const token of this.lootSystem.tokens) {
            this.physics.add.overlap(this.player.sprite, token, () => this.collectToken(token));
        }

        // Enemy overlaps
        for (const enemy of this.spawner.enemies) {
            this.setupEnemyOverlap(enemy);
        }

        // Boss overlap
        if (this.boss) {
            this.physics.add.overlap(this.player.sprite, this.boss.sprite, () => {
                if (this.player.takeDamage(Constants.BOSS_DAMAGE, this.time.now)) {
                    this.lastDamageSource = 'boss';
                }
                // Player damages boss on contact when invincible just ended
                this.boss.takeDamage(5);
            });
        }

        // Elevator overlap
        this.physics.add.overlap(this.player.sprite, this.elevatorSprite, () => {
            if (this.elevatorUnlocked) {
                this.goToNextFloor();
            }
        });
    }

    setupEnemyOverlap(enemy) {
        this.physics.add.overlap(this.player.sprite, enemy.sprite, () => {
            if (enemy instanceof CalendarInvite) {
                if (this.player.takeDamage(Constants.CAL_DAMAGE, this.time.now)) {
                    this.lastDamageSource = 'calendar';
                    this.enemiesEncountered++;
                }
            } else if (enemy instanceof ReplyAllChain) {
                if (this.player.takeDamage(Constants.REPLY_DAMAGE, this.time.now)) {
                    this.lastDamageSource = 'replyall';
                    this.enemiesEncountered++;
                }
            } else if (enemy instanceof SynergyGuy) {
                if (this.player.takeDamage(Constants.SYNERGY_DAMAGE, this.time.now)) {
                    this.lastDamageSource = 'synergy';
                    this.player.applySlow(this.time.now);
                    enemy.showSynergyPopup();
                    this.enemiesEncountered++;
                }
            }
        });
    }

    collectPickup(pickup) {
        if (!pickup.active) return;

        const type = pickup.powerupType;
        this.applyPowerup(type);
        pickup.destroy();

        // Remove from array
        const idx = this.lootSystem.pickups.indexOf(pickup);
        if (idx !== -1) this.lootSystem.pickups.splice(idx, 1);
    }

    applyPowerup(type) {
        const now = this.time.now;
        switch (type) {
            case PowerupType.COFFEE:
                this.player.heal(Constants.COFFEE_HEAL);
                this.coffeesConsumed++;
                this.score += Constants.SCORE_COFFEE;
                this.showPopup('+30 SANITY', Palette.GREEN);
                break;
            case PowerupType.HEADPHONES:
                this.player.headphonesUntil = now + Constants.HEADPHONES_DURATION;
                this.showPopup('HEADPHONES ON', Palette.TEAL);
                break;
            case PowerupType.OOO:
                this.player.oooUntil = now + Constants.OOO_DURATION;
                this.showPopup('OUT OF OFFICE', Palette.TEAL);
                break;
            case PowerupType.AGENDA:
                this.spawner.stunAll(Constants.AGENDA_DURATION, now);
                if (this.boss && !this.boss.defeated) {
                    this.boss.takeDamage(20);
                }
                this.showPopup('AGENDA SET', Palette.YELLOW);
                break;
            case PowerupType.DND:
                this.player.dndUntil = now + Constants.DND_DURATION;
                this.showPopup('DO NOT DISTURB', Palette.ORANGE);
                break;
            case PowerupType.ADVIL:
                this.player.heal(Constants.ADVIL_HEAL);
                this.showPopup('FULL RESTORE', Palette.GREEN_HI);
                break;
            case PowerupType.STAPLER:
                this.player.staplerAmmo += 5;
                this.showPopup('+5 STAPLER AMMO', Palette.ORANGE);
                break;
        }

        // Emit event for HUD
        this.events.emit('powerupCollected', type);
    }

    collectToken(token) {
        if (!token.active) return;
        token.destroy();
        this.tokenCount++;
        this.score += Constants.SCORE_TOKEN;

        const idx = this.lootSystem.tokens.indexOf(token);
        if (idx !== -1) this.lootSystem.tokens.splice(idx, 1);
    }

    showPopup(text, color) {
        const popup = this.add.text(this.player.x, this.player.y - 24, text, {
            fontFamily: '"Press Start 2P"',
            fontSize: '10px',
            color: color,
            stroke: Palette.DARK,
            strokeThickness: 4,
        }).setOrigin(0.5).setDepth(25);

        this.tweens.add({
            targets: popup,
            y: popup.y - 35,
            alpha: 0,
            duration: 2000,
            ease: 'Cubic.easeIn',
            onComplete: () => popup.destroy()
        });
    }

    fireStapler() {
        const now = this.time.now;
        if (this.player.staplerAmmo <= 0) {
            this.showPopup('NO AMMO', Palette.DIM);
            return;
        }
        if (now - this.player.lastFireTime < Constants.STAPLER_COOLDOWN) return;

        this.player.lastFireTime = now;
        this.player.staplerAmmo--;

        // Direction
        let dx = this.player.facingX;
        let dy = this.player.facingY;
        if (dx === 0 && dy === 0) dy = 1;
        // Normalize
        const len = Math.sqrt(dx * dx + dy * dy);
        dx /= len;
        dy /= len;

        const proj = this.physics.add.sprite(this.player.x, this.player.y, 'stapler_proj');
        proj.setDepth(11);
        proj.setVelocity(dx * Constants.STAPLER_SPEED, dy * Constants.STAPLER_SPEED);
        // Rotate to face direction
        proj.setRotation(Math.atan2(dy, dx));

        // Collide with walls — destroy on hit
        this.physics.add.collider(proj, this.wallGroup, () => {
            this.destroyProjectile(proj);
        });
        this.physics.add.collider(proj, this.deskGroup, () => {
            this.destroyProjectile(proj);
        });

        // Overlap with enemies
        for (const enemy of this.spawner.enemies) {
            if (enemy.sprite && enemy.sprite.active) {
                this.physics.add.overlap(proj, enemy.sprite, () => {
                    this.destroyEnemy(enemy);
                    this.destroyProjectile(proj);
                });
            }
        }

        // Overlap with boss
        if (this.boss && !this.boss.defeated) {
            this.physics.add.overlap(proj, this.boss.sprite, () => {
                this.boss.takeDamage(Constants.STAPLER_DAMAGE);
                this.destroyProjectile(proj);
                if (this.boss.defeated) {
                    this.checkQuota();
                }
            });
        }

        this.staplerProjectiles.push(proj);

        // Auto-destroy after lifetime
        this.time.delayedCall(Constants.STAPLER_LIFETIME, () => {
            this.destroyProjectile(proj);
        });
    }

    destroyProjectile(proj) {
        if (!proj.active) return;
        proj.destroy();
        const idx = this.staplerProjectiles.indexOf(proj);
        if (idx !== -1) this.staplerProjectiles.splice(idx, 1);
    }

    destroyEnemy(enemy) {
        if (!enemy.sprite || !enemy.sprite.active) return;

        // Pop effect
        this.showPopupAt(enemy.sprite.x, enemy.sprite.y, 'DEFEATED!', Palette.GREEN);

        // Drop token (guaranteed from defeated enemies)
        const token = this.lootSystem.spawnTokenAt(enemy.sprite.x, enemy.sprite.y);
        this.physics.add.overlap(this.player.sprite, token, () => this.collectToken(token));

        // On boss floor, defeated minions have a chance to drop stapler ammo
        if (this.isBossFloor && Math.random() < 0.6) {
            const ammo = this.lootSystem.spawnPowerupAt(enemy.sprite.x + 8, enemy.sprite.y, PowerupType.STAPLER);
            this.physics.add.overlap(this.player.sprite, ammo, () => this.collectPickup(ammo));
        }

        // Count toward quota
        enemy.proximityEntered = true;
        this.enemiesEncountered++;
        this.enemiesDefeated++;

        // Remove from spawner
        const idx = this.spawner.enemies.indexOf(enemy);
        if (idx !== -1) this.spawner.enemies.splice(idx, 1);
        enemy.destroy();
    }

    showPopupAt(x, y, text, color) {
        const popup = this.add.text(x, y - 14, text, {
            fontFamily: '"Press Start 2P"',
            fontSize: '10px',
            color: color,
            stroke: Palette.DARK,
            strokeThickness: 4,
        }).setOrigin(0.5).setDepth(25);

        this.tweens.add({
            targets: popup,
            y: popup.y - 30,
            alpha: 0,
            duration: 1800,
            ease: 'Cubic.easeIn',
            onComplete: () => popup.destroy()
        });
    }

    setupLowSanityEffects() {
        // Vignette overlay
        this.vignette = this.add.graphics().setDepth(100).setScrollFactor(0);
        this.vignette.setVisible(false);
    }

    updateLowSanityEffects() {
        const ratio = this.player.sanity / Constants.SANITY_MAX;
        if (ratio < Constants.SANITY_LOW_THRESHOLD) {
            this.vignette.setVisible(true);
            this.vignette.clear();
            const alpha = 0.3 + (1 - ratio / Constants.SANITY_LOW_THRESHOLD) * 0.4;
            this.vignette.fillStyle(0x000000, alpha);
            this.vignette.fillRect(0, 0, 80, Constants.GAME_HEIGHT);
            this.vignette.fillRect(Constants.GAME_WIDTH - 80, 0, 80, Constants.GAME_HEIGHT);
            this.vignette.fillRect(0, 0, Constants.GAME_WIDTH, 60);
            this.vignette.fillRect(0, Constants.GAME_HEIGHT - 60, Constants.GAME_WIDTH, 60);
            // Desaturate camera
            this.cameras.main.setAlpha(0.7 + ratio * 1.2);
        } else {
            this.vignette.setVisible(false);
            this.cameras.main.setAlpha(1);
        }
    }

    checkInteraction() {
        this.nearDesk = null;
        this.nearVending = false;

        // Check desks
        for (const deskData of this.mapGen.deskPositions) {
            const dpos = this.mapGen.tileToWorld(deskData.x, deskData.y);
            const dx = this.player.x - dpos.x;
            const dy = this.player.y - dpos.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < Constants.DESK_INTERACT_RANGE && !deskData.searched) {
                this.nearDesk = deskData;
                this.interactPrompt.setPosition(dpos.x, dpos.y - 24);
                this.interactPrompt.setText('[E] Search');
                this.interactPrompt.setVisible(true);
                break;
            }
        }

        // Check vending machine
        if (!this.nearDesk && this.mapGen.vendingPos) {
            const vpos = this.mapGen.tileToWorld(this.mapGen.vendingPos.x, this.mapGen.vendingPos.y);
            const dx = this.player.x - vpos.x;
            const dy = this.player.y - vpos.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < Constants.DESK_INTERACT_RANGE + 10 && this.vendingUses < Constants.VENDING_MAX_USES) {
                this.nearVending = true;
                this.interactPrompt.setPosition(vpos.x, vpos.y - 30);
                this.interactPrompt.setText(`[E] Buy (${Constants.VENDING_COST} tokens)`);
                this.interactPrompt.setVisible(true);
            }
        }

        if (!this.nearDesk && !this.nearVending) {
            this.interactPrompt.setVisible(false);
        }

        // Handle E press
        if (Phaser.Input.Keyboard.JustDown(this.player.interactKey)) {
            if (this.nearDesk) {
                const result = this.lootSystem.searchDesk(this.nearDesk);
                if (result.type === 'powerup') {
                    // applyPowerup shows its own popup, so skip the desk message
                    this.applyPowerup(result.powerup);
                } else if (result.type === 'trap') {
                    this.showPopup(result.message, Palette.CAL_RED);
                    const dpos = this.mapGen.tileToWorld(this.nearDesk.x, this.nearDesk.y);
                    const enemy = this.spawner.spawnReplyAllAt(dpos.x, dpos.y);
                    this.physics.add.collider(enemy.sprite, this.wallGroup);
                    this.physics.add.collider(enemy.sprite, this.deskGroup);
                    this.setupEnemyOverlap(enemy);
                } else {
                    this.showPopup(result.message, Palette.WHITE);
                }
                this.interactPrompt.setVisible(false);
            } else if (this.nearVending) {
                const result = this.lootSystem.vendingMachine(this.tokenCount);
                if (result.success) {
                    this.tokenCount -= result.cost;
                    this.vendingUses++;
                    this.applyPowerup(result.powerup);
                }
                this.showPopup(result.message, result.success ? Palette.GREEN : Palette.ORANGE);
            }
        }
    }

    checkQuota() {
        if (this.elevatorUnlocked) return;

        if (this.isBossFloor && !this.isEndless) {
            // Boss floor: unlock when boss defeated
            if (this.boss && this.boss.defeated) {
                this.unlockElevator();
                // Boss defeat animation
                this.tweens.add({
                    targets: this.boss.sprite,
                    alpha: 0,
                    scaleX: 2,
                    scaleY: 2,
                    duration: 1000,
                    onComplete: () => this.boss.destroy()
                });
            }
            return;
        }

        // Count enemies that entered proximity and left, or were stunned
        let count = 0;
        for (const enemy of this.spawner.enemies) {
            if (enemy.proximityEntered !== undefined && enemy.proximityEntered) {
                count++;
            }
        }
        // Also count enemies encountered via damage
        count = Math.max(count, this.enemiesEncountered);
        this.enemyQuota = count;

        if (count >= this.quotaTarget) {
            this.unlockElevator();
        }
    }

    unlockElevator() {
        if (this.elevatorUnlocked) return;
        this.elevatorUnlocked = true;
        this.elevatorSprite.setTexture('elevator_unlocked');
        this.showPopup('ELEVATOR OPEN', Palette.GREEN);
        this.events.emit('elevatorUnlocked');
    }

    goToNextFloor() {
        this.score += Constants.SCORE_FLOOR_COMPLETE;

        // Cleanup
        this.spawner.destroyAll();
        this.lootSystem.destroyAll();
        this.scene.stop('HUDScene');

        const nextFloor = this.floor + 1;
        const isEndless = this.isEndless || this.floor >= Constants.TOTAL_FLOORS;
        const isVictory = this.floor === Constants.TOTAL_FLOORS && !this.isEndless;

        this.scene.start('TransitionScene', {
            floor: nextFloor,
            score: this.score,
            tokens: this.tokenCount,
            coffeesConsumed: this.coffeesConsumed,
            enemiesEncountered: this.enemiesEncountered,
            endless: isEndless,
            victory: isVictory,
            staplerAmmo: this.player.staplerAmmo,
            avatar: this.avatar,
        });
    }

    update(time, delta) {
        const dt = delta / 1000;

        // Player update
        this.player.update(time, delta);

        // Sanity drain
        if (!this.player.isDNDActive(time)) {
            this.player.sanity = Math.max(0, this.player.sanity - this.sanityDrainRate * dt);
        }

        // Scoring
        this.scoreTimer += delta;
        if (this.scoreTimer >= 1000) {
            this.scoreTimer -= 1000;
            const multiplier = this.floor * 1.5;
            this.score += Math.floor(Constants.SCORE_PER_SECOND * multiplier);
        }

        // Enemies
        this.spawner.update(time, delta, this.player.x, this.player.y);

        // Token drops from defeated/dodged enemies (on proximity leave)
        for (const enemy of this.spawner.enemies) {
            if (enemy.proximityEntered && !enemy._tokenDropped) {
                const dx = this.player.x - enemy.sprite.x;
                const dy = this.player.y - enemy.sprite.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > 250) {
                    enemy._tokenDropped = true;
                    if (Math.random() < Constants.TOKEN_DROP_RATE) {
                        const token = this.lootSystem.spawnTokenAt(enemy.sprite.x, enemy.sprite.y);
                        this.physics.add.overlap(this.player.sprite, token, () => this.collectToken(token));
                    }
                }
            }
        }

        // Boss
        if (this.boss && !this.boss.defeated) {
            this.boss.update(time, delta, this.player.x, this.player.y);
        }

        // Quota
        this.checkQuota();

        // Stapler
        if (Phaser.Input.Keyboard.JustDown(this.staplerKey)) {
            this.fireStapler();
        }

        // Interaction
        this.checkInteraction();

        // Low sanity effects
        this.updateLowSanityEffects();

        // Game over check
        if (this.player.sanity <= 0) {
            this.scene.stop('HUDScene');
            this.scene.start('GameOverScene', {
                score: this.score,
                floor: this.floor,
                coffeesConsumed: this.coffeesConsumed,
                enemiesEncountered: this.enemiesEncountered,
                lastDamageSource: this.lastDamageSource,
                victory: false,
                avatar: this.avatar,
            });
        }

        // Emit HUD data
        this.events.emit('hudUpdate', {
            sanity: this.player.sanity,
            score: this.score,
            floor: this.floor,
            tokens: this.tokenCount,
            quota: this.enemyQuota,
            quotaTarget: this.quotaTarget,
            elevatorUnlocked: this.elevatorUnlocked,
            isBossFloor: this.isBossFloor,
            bossHP: this.boss ? this.boss.hpPercent : null,
            headphonesActive: this.player.isHeadphonesActive(time),
            oooActive: this.player.isOOOActive(time),
            dndActive: this.player.isDNDActive(time),
            headphonesRemaining: Math.max(0, this.player.headphonesUntil - time),
            oooRemaining: Math.max(0, this.player.oooUntil - time),
            dndRemaining: Math.max(0, this.player.dndUntil - time),
            staplerAmmo: this.player.staplerAmmo,
        });
    }
}
