import { Constants } from '../utils/Constants.js';
import { Palette, hexToNum } from '../utils/Palette.js';

export class HUDScene extends Phaser.Scene {
    constructor() {
        super('HUDScene');
    }

    init(data) {
        this.gameScene = data.gameScene;
    }

    create() {
        const W = Constants.GAME_WIDTH;
        const H = Constants.GAME_HEIGHT;

        // HUD background bar at bottom
        this.add.rectangle(W / 2, H - 18, W, 36, hexToNum(Palette.DARK), 0.75).setDepth(0);

        // Sanity bar (bottom left)
        this.add.text(10, H - 30, 'SANITY', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.DIM,
        });

        this.sanityBarBg = this.add.rectangle(10, H - 18, 150, 10, hexToNum(Palette.WALL_DARK)).setOrigin(0, 0.5);
        this.sanityBar = this.add.rectangle(10, H - 18, 150, 10, hexToNum(Palette.GREEN)).setOrigin(0, 0.5);

        // Score (bottom center)
        this.scoreText = this.add.text(W / 2, H - 18, 'SCORE: 0', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: Palette.WHITE,
        }).setOrigin(0.5);

        // Floor pips (bottom center-right)
        this.floorPips = [];
        for (let i = 0; i < Constants.TOTAL_FLOORS; i++) {
            const pip = this.add.rectangle(
                W / 2 + 90 + i * 14, H - 18,
                8, 8,
                hexToNum(Palette.DIM)
            );
            this.floorPips.push(pip);
        }

        // Stats (bottom right) — stacked
        this.tokenText = this.add.text(W - 100, H - 32, 'TOKENS: 0', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.YELLOW,
        });

        this.staplerText = this.add.text(W - 100, H - 22, 'STAPLER: 5', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.CAL_HDR,
        });

        this.coffeeText = this.add.text(W - 100, H - 12, 'COFFEE: 0', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.LIQUID,
        });

        // Enemies remaining (top left)
        this.quotaText = this.add.text(10, 10, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.DIM,
        });

        // Elevator text (top center)
        this.elevatorText = this.add.text(W / 2, 10, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '9px',
            color: Palette.GREEN,
        }).setOrigin(0.5).setVisible(false);

        // Boss HP bar (top center, visible only on boss floor)
        this.bossBarBg = this.add.rectangle(W / 2, 25, 200, 10, hexToNum(Palette.WALL_DARK)).setVisible(false);
        this.bossBar = this.add.rectangle(W / 2 - 100, 25, 200, 10, hexToNum(Palette.CAL_RED)).setOrigin(0, 0.5).setVisible(false);
        this.bossLabel = this.add.text(W / 2, 14, 'MANDATORY FUN', {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: Palette.CAL_HDR,
        }).setOrigin(0.5).setVisible(false);

        // Active powerup indicator (top right)
        this.powerupIndicator = this.add.text(W - 10, 10, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.TEAL,
        }).setOrigin(1, 0);

        // Listen for HUD updates
        this.gameScene.events.on('hudUpdate', this.updateHUD, this);
        this.gameScene.events.on('elevatorUnlocked', () => {
            this.elevatorText.setText('ELEVATOR OPEN \u2191');
            this.elevatorText.setVisible(true);
            this.tweens.add({
                targets: this.elevatorText,
                alpha: 0.3,
                duration: 500,
                yoyo: true,
                repeat: -1,
            });
        });
    }

    updateHUD(data) {
        // Sanity bar
        const sanityPct = data.sanity / Constants.SANITY_MAX;
        this.sanityBar.width = 150 * sanityPct;

        let barColor;
        if (sanityPct > 0.5) barColor = hexToNum(Palette.GREEN);
        else if (sanityPct > 0.25) barColor = hexToNum(Palette.YELLOW);
        else barColor = hexToNum(Palette.CAL_RED);
        this.sanityBar.setFillStyle(barColor);

        // Score
        this.scoreText.setText(`SCORE: ${data.score}`);

        // Floor pips
        for (let i = 0; i < this.floorPips.length; i++) {
            if (i < data.floor) {
                this.floorPips[i].setFillStyle(hexToNum(Palette.GREEN));
            } else if (i === data.floor - 1) {
                this.floorPips[i].setFillStyle(hexToNum(Palette.YELLOW));
            }
        }

        // Tokens/coffee/stapler
        this.tokenText.setText(`TOKENS: ${data.tokens}`);
        this.coffeeText.setText(`COFFEE: ${data.coffeesConsumed || 0}`);
        this.staplerText.setText(`STAPLER: ${data.staplerAmmo !== undefined ? data.staplerAmmo : 0}`);

        // Quota
        if (!data.elevatorUnlocked) {
            if (data.isBossFloor) {
                this.quotaText.setText('DEFEAT THE BOSS');
            } else {
                this.quotaText.setText(`ENCOUNTERS: ${data.quota}/${data.quotaTarget}`);
            }
        } else {
            this.quotaText.setText('');
        }

        // Boss HP
        if (data.bossHP !== null && data.bossHP !== undefined) {
            this.bossBarBg.setVisible(true);
            this.bossBar.setVisible(true);
            this.bossLabel.setVisible(true);
            this.bossBar.width = 200 * data.bossHP;
        } else {
            this.bossBarBg.setVisible(false);
            this.bossBar.setVisible(false);
            this.bossLabel.setVisible(false);
        }

        // Active powerups
        const powerups = [];
        if (data.headphonesActive) powerups.push(`HEADPHONES ${Math.ceil(data.headphonesRemaining / 1000)}s`);
        if (data.oooActive) powerups.push(`OOO ${Math.ceil(data.oooRemaining / 1000)}s`);
        if (data.dndActive) powerups.push(`DND ${Math.ceil(data.dndRemaining / 1000)}s`);
        this.powerupIndicator.setText(powerups.join('\n'));
    }
}
