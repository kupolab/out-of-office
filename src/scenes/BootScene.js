import { Palette, hexToNum } from '../utils/Palette.js';
import { Constants } from '../utils/Constants.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    create() {
        this.generateTextures();
        this.scene.start('TitleScene');
    }

    generateTextures() {
        this.makeFloorTiles();
        this.makeWallTile();
        this.makePlayer();
        this.makeCalendarInvite();
        this.makeReplyAll();
        this.makeSynergyGuy();
        this.makeBoss();
        this.makeCoffee();
        this.makeDesk();
        this.makeVendingMachine();
        this.makeElevator();
        this.makeExitSign();
        this.makeToken();
        this.makePowerupIcons();
    }

    makeFloorTiles() {
        const s = Constants.TILE_SIZE;
        // Floor A — base tile
        let g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.FLOOR_A));
        g.fillRect(0, 0, s, s);
        // Subtle grout line (very faint)
        g.fillStyle(hexToNum(Palette.FLOOR_HI), 0.12);
        g.fillRect(0, 0, s, 1);
        g.fillRect(0, 0, 1, s);
        g.generateTexture('floor_a', s, s);
        g.destroy();

        // Floor B — nearly identical, just a hair lighter
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.FLOOR_B));
        g.fillRect(0, 0, s, s);
        g.fillStyle(hexToNum(Palette.FLOOR_HI), 0.12);
        g.fillRect(0, 0, s, 1);
        g.fillRect(0, 0, 1, s);
        g.generateTexture('floor_b', s, s);
        g.destroy();
    }

    makeWallTile() {
        const s = Constants.TILE_SIZE;
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        // Solid dark base — clean block
        g.fillStyle(hexToNum(Palette.WALL_DARK));
        g.fillRect(0, 0, s, s);
        // Slightly lighter face
        g.fillStyle(hexToNum(Palette.WALL_MID));
        g.fillRect(0, 2, s, s - 2);
        // Top highlight edge (the only detail — reads as a ledge)
        g.fillStyle(hexToNum(Palette.WALL_HI));
        g.fillRect(0, 0, s, 1);
        g.fillStyle(hexToNum(Palette.WALL_TOP));
        g.fillRect(0, 1, s, 1);
        g.generateTexture('wall', s, s);
        g.destroy();
    }

    makePlayer() {
        const w = 18, h = 28;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Shadow
        g.fillStyle(0x000000, 0.3);
        g.fillEllipse(w / 2, h - 2, 14, 5);

        // Shoes
        g.fillStyle(hexToNum(Palette.SHOE));
        g.fillRect(4, h - 5, 4, 3);
        g.fillRect(10, h - 5, 4, 3);

        // Pants
        g.fillStyle(hexToNum(Palette.PANTS));
        g.fillRect(4, 17, 4, 7);
        g.fillRect(10, 17, 4, 7);

        // Shirt body
        g.fillStyle(hexToNum(Palette.SHIRT));
        g.fillRect(3, 9, 12, 9);
        // Shirt highlight (left rim light)
        g.fillStyle(hexToNum(Palette.SHIRT_HI));
        g.fillRect(3, 9, 1, 9);
        // Shirt shadow
        g.fillStyle(hexToNum(Palette.SHIRT_SH));
        g.fillRect(14, 9, 1, 9);

        // Tie
        g.fillStyle(hexToNum(Palette.TIE));
        g.fillRect(8, 9, 2, 7);
        g.fillStyle(hexToNum(Palette.TIE_HI));
        g.fillRect(8, 9, 2, 1);

        // Arms
        g.fillStyle(hexToNum(Palette.SHIRT));
        g.fillRect(1, 10, 2, 6);
        g.fillRect(15, 10, 2, 6);

        // Skin hands
        g.fillStyle(hexToNum(Palette.SKIN));
        g.fillRect(1, 16, 2, 2);
        g.fillRect(15, 16, 2, 2);

        // Head
        g.fillStyle(hexToNum(Palette.SKIN));
        g.fillRect(5, 2, 8, 7);
        // Skin shadow
        g.fillStyle(hexToNum(Palette.SKIN_SH));
        g.fillRect(5, 7, 8, 2);

        // Hair
        g.fillStyle(hexToNum(Palette.HAIR));
        g.fillRect(5, 1, 8, 3);
        g.fillRect(4, 2, 1, 3);
        g.fillRect(13, 2, 1, 3);

        // Eyes
        g.fillStyle(0xffffff);
        g.fillRect(7, 4, 2, 2);
        g.fillRect(11, 4, 2, 2);
        g.fillStyle(hexToNum(Palette.HAIR));
        g.fillRect(8, 5, 1, 1);
        g.fillRect(12, 5, 1, 1);

        g.generateTexture('player', w, h);
        g.destroy();
    }

    makeCalendarInvite() {
        const s = 22;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Body
        g.fillStyle(hexToNum(Palette.CAL_BODY));
        g.fillRect(1, 1, s - 2, s - 2);

        // Header bar
        g.fillStyle(hexToNum(Palette.CAL_RED));
        g.fillRect(1, 1, s - 2, 6);
        g.fillStyle(hexToNum(Palette.CAL_HDR));
        g.fillRect(1, 1, s - 2, 2);

        // Calendar binding rings
        g.fillStyle(hexToNum(Palette.CAL_DARK));
        g.fillRect(5, 0, 2, 3);
        g.fillRect(10, 0, 2, 3);
        g.fillRect(15, 0, 2, 3);

        // Grid dots on body
        g.fillStyle(hexToNum(Palette.CAL_DARK), 0.4);
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                g.fillRect(5 + c * 5, 9 + r * 4, 2, 2);
            }
        }

        // Border
        g.lineStyle(1, hexToNum(Palette.CAL_DARK), 0.6);
        g.strokeRect(1, 1, s - 2, s - 2);

        g.generateTexture('calendar', s, s);
        g.destroy();

        // Aggro version with yellow dot
        const g2 = this.make.graphics({ x: 0, y: 0, add: false });
        g2.fillStyle(hexToNum(Palette.CAL_BODY));
        g2.fillRect(1, 1, s - 2, s - 2);
        g2.fillStyle(hexToNum(Palette.CAL_RED));
        g2.fillRect(1, 1, s - 2, 6);
        g2.fillStyle(hexToNum(Palette.CAL_HDR));
        g2.fillRect(1, 1, s - 2, 2);
        g2.fillStyle(hexToNum(Palette.CAL_DARK));
        g2.fillRect(5, 0, 2, 3);
        g2.fillRect(10, 0, 2, 3);
        g2.fillRect(15, 0, 2, 3);
        g2.fillStyle(hexToNum(Palette.CAL_DARK), 0.4);
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                g2.fillRect(5 + c * 5, 9 + r * 4, 2, 2);
            }
        }
        g2.lineStyle(1, hexToNum(Palette.CAL_DARK), 0.6);
        g2.strokeRect(1, 1, s - 2, s - 2);
        // Yellow aggro dot
        g2.fillStyle(hexToNum(Palette.YELLOW));
        g2.fillCircle(s - 4, 4, 3);
        g2.generateTexture('calendar_aggro', s, s);
        g2.destroy();
    }

    makeReplyAll() {
        const w = 20, h = 20;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Envelope body
        g.fillStyle(hexToNum(Palette.REPLY_BLUE));
        g.fillRect(2, 5, w - 4, h - 8);

        // Envelope flap (triangle)
        g.fillStyle(hexToNum(Palette.REPLY_HI));
        g.fillTriangle(2, 5, w / 2, h / 2 + 1, w - 2, 5);

        // Bottom fold
        g.fillStyle(hexToNum(Palette.REPLY_BLUE), 0.7);
        g.fillTriangle(2, h - 3, w / 2, h / 2 + 2, w - 2, h - 3);

        // Reply arrows
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillTriangle(1, 10, 5, 7, 5, 13);
        g.fillTriangle(w - 1, 10, w - 5, 7, w - 5, 13);

        g.generateTexture('replyall', w, h);
        g.destroy();
    }

    makeSynergyGuy() {
        const w = 20, h = 28;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Shadow
        g.fillStyle(0x000000, 0.3);
        g.fillEllipse(w / 2, h - 2, 12, 5);

        // Shoes
        g.fillStyle(hexToNum(Palette.SHOE));
        g.fillRect(4, h - 5, 4, 3);
        g.fillRect(12, h - 5, 4, 3);

        // Pants
        g.fillStyle(hexToNum(Palette.SYN_SUIT));
        g.fillRect(4, 17, 4, 7);
        g.fillRect(12, 17, 4, 7);

        // Suit body
        g.fillStyle(hexToNum(Palette.SYN_SUIT));
        g.fillRect(3, 9, 14, 9);

        // Suit highlight
        g.fillStyle(0x6a1b9a);
        g.fillRect(3, 9, 1, 9);

        // Head
        g.fillStyle(hexToNum(Palette.SYN_SKIN));
        g.fillRect(5, 2, 10, 7);
        g.fillStyle(hexToNum(Palette.SKIN_SH));
        g.fillRect(5, 7, 10, 2);

        // Hair (slick)
        g.fillStyle(hexToNum(Palette.HAIR));
        g.fillRect(5, 1, 10, 2);

        // Sunglasses
        g.fillStyle(0x111111);
        g.fillRect(6, 4, 3, 2);
        g.fillRect(11, 4, 3, 2);
        g.fillRect(9, 4, 2, 1);

        // Briefcase
        g.fillStyle(hexToNum(Palette.DESK_2));
        g.fillRect(16, 14, 4, 6);
        g.fillStyle(hexToNum(Palette.DESK_HI));
        g.fillRect(17, 14, 2, 1);

        // Smile
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(8, 7, 4, 1);

        g.generateTexture('synergyguy', w, h);
        g.destroy();
    }

    makeBoss() {
        const s = 48;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Shadow
        g.fillStyle(0x000000, 0.3);
        g.fillEllipse(s / 2, s - 3, 40, 10);

        // Body — big suit
        g.fillStyle(hexToNum(Palette.SYN_SUIT));
        g.fillRect(8, 14, 32, 28);
        g.fillStyle(0x6a1b9a);
        g.fillRect(8, 14, 2, 28);

        // Legs
        g.fillStyle(hexToNum(Palette.SYN_SUIT));
        g.fillRect(12, 38, 8, 8);
        g.fillRect(28, 38, 8, 8);

        // Shoes
        g.fillStyle(hexToNum(Palette.SHOE));
        g.fillRect(11, 44, 10, 4);
        g.fillRect(27, 44, 10, 4);

        // Head
        g.fillStyle(hexToNum(Palette.SYN_SKIN));
        g.fillRect(14, 3, 20, 12);
        g.fillStyle(hexToNum(Palette.SKIN_SH));
        g.fillRect(14, 12, 20, 3);

        // Hair
        g.fillStyle(hexToNum(Palette.HAIR));
        g.fillRect(14, 1, 20, 4);

        // Crown
        g.fillStyle(hexToNum(Palette.YELLOW));
        g.fillTriangle(16, 2, 18, -2, 20, 2);
        g.fillTriangle(22, 2, 24, -3, 26, 2);
        g.fillTriangle(28, 2, 30, -2, 32, 2);

        // Sunglasses
        g.fillStyle(0x111111);
        g.fillRect(16, 7, 6, 3);
        g.fillRect(26, 7, 6, 3);
        g.fillRect(22, 8, 4, 1);

        // Big smile
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(18, 12, 12, 2);

        // Arms
        g.fillStyle(hexToNum(Palette.SYN_SUIT));
        g.fillRect(3, 16, 5, 14);
        g.fillRect(40, 16, 5, 14);
        // Hands
        g.fillStyle(hexToNum(Palette.SYN_SKIN));
        g.fillRect(3, 30, 5, 4);
        g.fillRect(40, 30, 5, 4);

        // "MANDATORY FUN" badge
        g.fillStyle(hexToNum(Palette.CAL_RED));
        g.fillRect(16, 20, 16, 6);
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(17, 21, 1, 1);
        g.fillRect(19, 21, 1, 1);
        g.fillRect(21, 21, 1, 1);
        g.fillRect(23, 21, 1, 1);
        g.fillRect(25, 21, 1, 1);
        g.fillRect(27, 21, 1, 1);
        g.fillRect(29, 21, 1, 1);
        g.fillRect(30, 21, 1, 1);

        g.generateTexture('boss', s, s);
        g.destroy();
    }

    makeCoffee() {
        const w = 16, h = 18;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Cup body
        g.fillStyle(hexToNum(Palette.CUP_BROWN));
        g.fillRect(3, 6, 10, 10);
        g.fillStyle(hexToNum(Palette.CUP_MID));
        g.fillRect(3, 6, 2, 10);

        // Lid
        g.fillStyle(hexToNum(Palette.CUP_LID));
        g.fillRect(2, 4, 12, 3);

        // Liquid top
        g.fillStyle(hexToNum(Palette.LIQUID));
        g.fillRect(4, 5, 8, 1);

        // Handle
        g.fillStyle(hexToNum(Palette.CUP_BROWN));
        g.fillRect(13, 8, 2, 2);
        g.fillRect(14, 7, 1, 5);
        g.fillRect(13, 11, 2, 2);

        // Steam
        g.fillStyle(hexToNum(Palette.WHITE), 0.5);
        g.fillRect(6, 1, 1, 2);
        g.fillRect(8, 0, 1, 2);
        g.fillRect(10, 1, 1, 2);

        g.generateTexture('coffee', w, h);
        g.destroy();
    }

    makeDesk() {
        const w = 48, h = 32;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Desk surface
        g.fillStyle(hexToNum(Palette.DESK_1));
        g.fillRect(0, 8, w, h - 8);
        g.fillStyle(hexToNum(Palette.DESK_2));
        g.fillRect(0, 8, w, 4);
        g.fillStyle(hexToNum(Palette.DESK_HI));
        g.fillRect(0, 8, w, 2);

        // Monitor
        g.fillStyle(hexToNum(Palette.SCREEN));
        g.fillRect(12, 0, 24, 14);
        // Screen content
        g.fillStyle(hexToNum(Palette.SCR_GLOW));
        g.fillRect(13, 1, 22, 12);
        // Code lines
        g.fillStyle(hexToNum(Palette.SCR_BRT));
        g.fillRect(15, 3, 10, 1);
        g.fillStyle(hexToNum(Palette.SCR_HI));
        g.fillRect(15, 5, 7, 1);
        g.fillStyle(hexToNum(Palette.GREEN));
        g.fillRect(15, 7, 12, 1);
        g.fillStyle(hexToNum(Palette.SCR_BRT));
        g.fillRect(15, 9, 5, 1);

        // Monitor stand
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(22, 14, 4, 3);
        g.fillRect(19, 16, 10, 2);

        // Keyboard
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(4, 18, 14, 4);
        // Key highlights
        g.fillStyle(hexToNum(Palette.WALL_HI), 0.3);
        for (let i = 0; i < 4; i++) {
            g.fillRect(5 + i * 3, 19, 2, 1);
        }

        // Legs
        g.fillStyle(hexToNum(Palette.DESK_1));
        g.fillRect(2, h - 4, 3, 4);
        g.fillRect(w - 5, h - 4, 3, 4);

        g.generateTexture('desk', w, h);
        g.destroy();
    }

    makeVendingMachine() {
        const w = 32, h = 48;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Body
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(0, 0, w, h);
        g.fillStyle(hexToNum(Palette.WALL_HI));
        g.fillRect(0, 0, w, 3);

        // Glass front
        g.fillStyle(0x1a237e, 0.6);
        g.fillRect(3, 6, 26, 28);

        // Items inside
        const colors = [hexToNum(Palette.CAL_RED), hexToNum(Palette.GREEN),
                        hexToNum(Palette.YELLOW), hexToNum(Palette.REPLY_BLUE),
                        hexToNum(Palette.ORANGE), hexToNum(Palette.TEAL)];
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                g.fillStyle(colors[(r * 3 + c) % colors.length]);
                g.fillRect(5 + c * 8, 8 + r * 9, 5, 6);
            }
        }

        // Dispense slot
        g.fillStyle(0x111111);
        g.fillRect(4, 36, 24, 8);
        g.fillStyle(hexToNum(Palette.DIM), 0.5);
        g.fillRect(4, 36, 24, 1);

        g.generateTexture('vending', w, h);
        g.destroy();
    }

    makeElevator() {
        // Locked
        const w = 32, h = 40;
        let g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.WALL_MID));
        g.fillRect(0, 0, w, h);
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(4, 4, 10, h - 8);
        g.fillRect(18, 4, 10, h - 8);
        // Door seam
        g.fillStyle(hexToNum(Palette.WALL_DARK));
        g.fillRect(15, 2, 2, h - 4);
        // Arrow (grey)
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillTriangle(w / 2, 2, w / 2 - 5, 10, w / 2 + 5, 10);
        g.generateTexture('elevator_locked', w, h);
        g.destroy();

        // Unlocked
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.WALL_MID));
        g.fillRect(0, 0, w, h);
        g.fillStyle(hexToNum(Palette.GREEN), 0.15);
        g.fillRect(0, 0, w, h);
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(4, 4, 10, h - 8);
        g.fillRect(18, 4, 10, h - 8);
        // Door seam (green glow)
        g.fillStyle(hexToNum(Palette.GREEN));
        g.fillRect(15, 2, 2, h - 4);
        g.fillStyle(hexToNum(Palette.GREEN_HI), 0.4);
        g.fillRect(13, 2, 1, h - 4);
        g.fillRect(18, 2, 1, h - 4);
        // Arrow (green)
        g.fillStyle(hexToNum(Palette.GREEN));
        g.fillTriangle(w / 2, 1, w / 2 - 6, 10, w / 2 + 6, 10);
        g.generateTexture('elevator_unlocked', w, h);
        g.destroy();
    }

    makeExitSign() {
        const w = 64, h = 13;
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Red glow halo
        g.fillStyle(hexToNum(Palette.CAL_RED), 0.15);
        g.fillRect(-3, -3, w + 6, h + 6);

        // Body
        g.fillStyle(hexToNum(Palette.EXIT_RED));
        g.fillRect(0, 0, w, h);

        // Divider
        g.fillStyle(hexToNum(Palette.EXIT_TXT), 0.5);
        g.fillRect(44, 1, 1, h - 2);

        // Bracket mounts
        g.fillStyle(hexToNum(Palette.WALL_HI));
        g.fillRect(1, 0, 3, 2);
        g.fillRect(w - 4, 0, 3, 2);
        g.fillRect(1, h - 2, 3, 2);
        g.fillRect(w - 4, h - 2, 3, 2);

        g.generateTexture('exitsign', w, h);
        g.destroy();
    }

    makeToken() {
        const s = 12;
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.YELLOW));
        g.fillCircle(s / 2, s / 2, s / 2 - 1);
        g.fillStyle(hexToNum(Palette.ORANGE));
        g.fillCircle(s / 2, s / 2, s / 2 - 3);
        g.fillStyle(hexToNum(Palette.YELLOW));
        g.fillRect(s / 2 - 1, s / 2 - 2, 2, 4);
        g.generateTexture('token', s, s);
        g.destroy();
    }

    makePowerupIcons() {
        const s = 16;

        // Headphones
        let g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.DIM));
        g.fillRect(2, 4, 3, 8);
        g.fillRect(s - 5, 4, 3, 8);
        g.fillStyle(hexToNum(Palette.WALL_HI));
        g.fillRect(3, 1, s - 6, 3);
        g.generateTexture('headphones', s, s);
        g.destroy();

        // Out of Office (envelope with checkmark)
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.TEAL));
        g.fillRect(1, 3, s - 2, s - 6);
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(5, 7, 2, 4);
        g.fillRect(7, 9, 2, 2);
        g.fillRect(9, 7, 2, 2);
        g.generateTexture('ooo', s, s);
        g.destroy();

        // Agenda (clipboard)
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.DESK_HI));
        g.fillRect(3, 1, s - 6, s - 2);
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(5, 4, 6, 1);
        g.fillRect(5, 7, 6, 1);
        g.fillRect(5, 10, 4, 1);
        g.generateTexture('agenda', s, s);
        g.destroy();

        // Do Not Disturb (red circle with line)
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.CAL_RED));
        g.fillCircle(s / 2, s / 2, 6);
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(4, s / 2 - 1, s - 8, 2);
        g.generateTexture('dnd', s, s);
        g.destroy();

        // Advil (pill)
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(hexToNum(Palette.WHITE));
        g.fillRect(3, 5, s - 6, s - 10);
        g.fillStyle(hexToNum(Palette.REPLY_BLUE));
        g.fillRect(3, 5, (s - 6) / 2, s - 10);
        g.generateTexture('advil', s, s);
        g.destroy();
    }
}
