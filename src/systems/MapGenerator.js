import { Constants } from '../utils/Constants.js';

export class MapGenerator {
    constructor(floor) {
        this.floor = floor;
        this.cols = Constants.MAP_COLS;
        this.rows = Constants.MAP_ROWS;
        this.gridCols = Constants.GRID_COLS;
        this.gridRows = Constants.GRID_ROWS;
        this.tileSize = Constants.TILE_SIZE;
        this.map = [];
        this.rooms = [];
        this.corridors = [];
        this.spawnPoint = null;
        this.elevatorPos = null;
        this.deskPositions = [];
        this.vendingPos = null;
        this.enemySpawnZones = [];
        this.lootSpawnPoints = [];
        this.plantPositions = [];
        this.watercoolerPositions = [];
    }

    generate() {
        // Init all walls
        this.map = [];
        for (let y = 0; y < this.rows; y++) {
            this.map[y] = [];
            for (let x = 0; x < this.cols; x++) {
                this.map[y][x] = Constants.TILE_WALL;
            }
        }

        this.placeRooms();
        this.connectRooms();
        this.ensureConnectivity();
        this.placeSpawnAndElevator();
        this.populateRooms();
        return this;
    }

    placeRooms() {
        const cellW = Math.floor(this.cols / this.gridCols);
        const cellH = Math.floor(this.rows / this.gridRows);

        for (let gy = 0; gy < this.gridRows; gy++) {
            for (let gx = 0; gx < this.gridCols; gx++) {
                if (Math.random() > Constants.ROOM_FILL_RATE) continue;

                const minW = 5;
                const minH = 4;
                const maxW = cellW - 2;
                const maxH = cellH - 2;
                const rw = minW + Math.floor(Math.random() * (maxW - minW + 1));
                const rh = minH + Math.floor(Math.random() * (maxH - minH + 1));

                const rx = gx * cellW + 1 + Math.floor(Math.random() * (cellW - rw - 1));
                const ry = gy * cellH + 1 + Math.floor(Math.random() * (cellH - rh - 1));

                // Clamp
                const x1 = Math.max(1, rx);
                const y1 = Math.max(1, ry);
                const x2 = Math.min(this.cols - 2, rx + rw);
                const y2 = Math.min(this.rows - 2, ry + rh);

                const room = { x1, y1, x2, y2, gx, gy, cx: 0, cy: 0 };
                room.cx = Math.floor((x1 + x2) / 2);
                room.cy = Math.floor((y1 + y2) / 2);

                // Carve
                for (let y = y1; y <= y2; y++) {
                    for (let x = x1; x <= x2; x++) {
                        this.map[y][x] = Constants.TILE_FLOOR;
                    }
                }

                this.rooms.push(room);
            }
        }

        // Guarantee at least 4 rooms
        if (this.rooms.length < 4) {
            return this.generate();
        }
    }

    connectRooms() {
        // Connect each room to next in list
        for (let i = 0; i < this.rooms.length - 1; i++) {
            this.carveCorridor(this.rooms[i], this.rooms[i + 1]);
        }
        // Extra connections for variety
        for (let i = 0; i < this.rooms.length; i++) {
            for (let j = i + 2; j < this.rooms.length; j++) {
                if (Math.abs(this.rooms[i].gx - this.rooms[j].gx) + Math.abs(this.rooms[i].gy - this.rooms[j].gy) <= 1) {
                    if (Math.random() < 0.3) {
                        this.carveCorridor(this.rooms[i], this.rooms[j]);
                    }
                }
            }
        }
    }

    carveCorridor(roomA, roomB) {
        let x = roomA.cx;
        let y = roomA.cy;
        const tx = roomB.cx;
        const ty = roomB.cy;

        // L-shaped corridor
        while (x !== tx) {
            if (x >= 1 && x < this.cols - 1 && y >= 1 && y < this.rows - 1) {
                this.map[y][x] = Constants.TILE_FLOOR;
                // Widen corridor
                if (y + 1 < this.rows - 1) this.map[y + 1][x] = Constants.TILE_FLOOR;
            }
            x += x < tx ? 1 : -1;
        }
        while (y !== ty) {
            if (x >= 1 && x < this.cols - 1 && y >= 1 && y < this.rows - 1) {
                this.map[y][x] = Constants.TILE_FLOOR;
                if (x + 1 < this.cols - 1) this.map[y][x + 1] = Constants.TILE_FLOOR;
            }
            y += y < ty ? 1 : -1;
        }
    }

    ensureConnectivity() {
        // BFS from first room to verify all rooms reachable
        if (this.rooms.length < 2) return;
        const visited = new Set();
        const queue = [`${this.rooms[0].cx},${this.rooms[0].cy}`];
        visited.add(queue[0]);

        while (queue.length > 0) {
            const [cx, cy] = queue.shift().split(',').map(Number);
            const neighbors = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
            for (const [nx, ny] of neighbors) {
                const key = `${nx},${ny}`;
                if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows &&
                    !visited.has(key) && this.map[ny][nx] === Constants.TILE_FLOOR) {
                    visited.add(key);
                    queue.push(key);
                }
            }
        }

        // Connect any unreachable rooms
        for (const room of this.rooms) {
            if (!visited.has(`${room.cx},${room.cy}`)) {
                this.carveCorridor(room, this.rooms[0]);
            }
        }
    }

    placeSpawnAndElevator() {
        // Player spawns in first room
        const spawnRoom = this.rooms[0];
        this.spawnPoint = { x: spawnRoom.cx, y: spawnRoom.cy };

        // Elevator in farthest room
        let maxDist = 0;
        let elevRoom = this.rooms[this.rooms.length - 1];
        for (const room of this.rooms) {
            const dist = Math.abs(room.cx - spawnRoom.cx) + Math.abs(room.cy - spawnRoom.cy);
            if (dist > maxDist) {
                maxDist = dist;
                elevRoom = room;
            }
        }

        // Place elevator at top of the room
        const ex = elevRoom.cx;
        const ey = elevRoom.y1;
        this.elevatorPos = { x: ex, y: ey };
        this.map[ey][ex] = Constants.TILE_ELEVATOR;
        if (ex + 1 < this.cols && this.map[ey][ex + 1] !== Constants.TILE_WALL) {
            this.map[ey][ex + 1] = Constants.TILE_ELEVATOR;
        }
    }

    populateRooms() {
        const vendingRoomIdx = Math.floor(Math.random() * this.rooms.length);
        let watercoolerPlaced = false;
        // Track occupied decoration positions to prevent overlaps
        const occupied = new Set();
        const occupy = (x, y) => { occupied.add(`${x},${y}`); };
        const isFree = (x, y) => !occupied.has(`${x},${y}`) && this.map[y][x] === Constants.TILE_FLOOR;
        const isNearSpawn = (x, y, room, isSpawn) => isSpawn && Math.abs(x - room.cx) < 3 && Math.abs(y - room.cy) < 3;

        for (let i = 0; i < this.rooms.length; i++) {
            const room = this.rooms[i];
            const isSpawnRoom = (i === 0);
            const rw = room.x2 - room.x1;
            const rh = room.y2 - room.y1;

            // Desks — placed in organized rows (every 3 tiles, centered in room)
            if (rw >= 4 && rh >= 3) {
                const rowCount = rh >= 6 ? 2 : 1;
                for (let r = 0; r < rowCount; r++) {
                    // Place desk rows in the middle band of the room, away from edges
                    const dy = room.y1 + 2 + Math.floor((rh - 3) * (r + 1) / (rowCount + 1));
                    // Start 2 tiles in from left edge, space every 3 tiles
                    for (let dx = room.x1 + 2; dx < room.x2 - 2; dx += 3) {
                        if (isFree(dx, dy) && !isNearSpawn(dx, dy, room, isSpawnRoom)) {
                            this.map[dy][dx] = Constants.TILE_DESK;
                            this.deskPositions.push({ x: dx, y: dy, searched: false });
                            occupy(dx, dy);
                            // Also reserve adjacent tiles so nothing crowds the desk
                            occupy(dx - 1, dy);
                            occupy(dx + 1, dy);
                            occupy(dx, dy - 1);
                            occupy(dx, dy + 1);
                        }
                    }
                }
            }

            // Vending machine (1 per floor) — placed against top-right wall
            if (i === vendingRoomIdx) {
                const vx = room.x2 - 1;
                const vy = room.y1 + 1;
                if (isFree(vx, vy)) {
                    this.map[vy][vx] = Constants.TILE_VENDING;
                    this.vendingPos = { x: vx, y: vy };
                    occupy(vx, vy);
                }
            }

            // Watercooler — against top wall, offset from corner
            if (!watercoolerPlaced && i > 0 && Math.random() < 0.4) {
                const wx = room.x1 + Math.floor(rw / 2);
                const wy = room.y1 + 1;
                if (isFree(wx, wy)) {
                    this.watercoolerPositions.push({ x: wx, y: wy });
                    occupy(wx, wy);
                    watercoolerPlaced = true;
                }
            }

            // Plants — in actual room corners only if free
            const corners = [
                { x: room.x1 + 1, y: room.y1 + 1 },
                { x: room.x2 - 1, y: room.y1 + 1 },
                { x: room.x1 + 1, y: room.y2 - 1 },
                { x: room.x2 - 1, y: room.y2 - 1 },
            ];
            // Shuffle corners so placement varies
            for (let j = corners.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [corners[j], corners[k]] = [corners[k], corners[j]];
            }
            let plantsPlaced = 0;
            for (const corner of corners) {
                if (plantsPlaced >= 2) break;
                if (Math.random() < 0.45 && isFree(corner.x, corner.y) &&
                    !isNearSpawn(corner.x, corner.y, room, isSpawnRoom)) {
                    this.plantPositions.push({ x: corner.x, y: corner.y });
                    occupy(corner.x, corner.y);
                    plantsPlaced++;
                }
            }

            // Enemy spawn zones (not spawn room)
            if (!isSpawnRoom) {
                this.enemySpawnZones.push({
                    x: room.cx,
                    y: room.cy,
                    room: room
                });
            }

            // Loot points in some rooms
            if (Math.random() < 0.5 && !isSpawnRoom) {
                const lx = room.x1 + 2 + Math.floor(Math.random() * Math.max(1, rw - 3));
                const ly = room.y1 + 2 + Math.floor(Math.random() * Math.max(1, rh - 3));
                if (isFree(lx, ly)) {
                    this.lootSpawnPoints.push({ x: lx, y: ly });
                }
            }
        }
    }

    isWalkable(tileX, tileY) {
        if (tileX < 0 || tileX >= this.cols || tileY < 0 || tileY >= this.rows) return false;
        const tile = this.map[tileY][tileX];
        return tile === Constants.TILE_FLOOR || tile === Constants.TILE_ELEVATOR;
    }

    worldToTile(wx, wy) {
        return {
            x: Math.floor(wx / this.tileSize),
            y: Math.floor(wy / this.tileSize)
        };
    }

    tileToWorld(tx, ty) {
        return {
            x: tx * this.tileSize + this.tileSize / 2,
            y: ty * this.tileSize + this.tileSize / 2
        };
    }
}
