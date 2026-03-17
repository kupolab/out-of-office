# Out of Office

A browser-based 2D pixel art dungeon crawler set in the world's worst office. Navigate procedurally generated floors, dodge Calendar Invites, avoid Reply-All Chains, and survive the dreaded Mandatory Fun.

## Play

- **GitHub Pages**: [kupolab.github.io/out-of-office](https://kupolab.github.io/out-of-office)
- **itch.io**: [kupolab.itch.io/out-of-office](https://kupolab.itch.io/out-of-office)

## Controls

| Key | Action |
|-----|--------|
| WASD / Arrow Keys | Move (8-directional) |
| E | Search desks / Use vending machine |
| Enter | Start game / Restart |

## Gameplay

- **Sanity Meter** — starts at 100, drains over time. Enemies drain it faster. Hit 0 and it's game over.
- **3 Floors + Boss** — clear the enemy quota on each floor to unlock the elevator. Floor 4 is the boss fight.
- **Endless Mode** — after defeating the boss, the floors keep going.
- **Loot** — search desks for coffee, powerups, or traps. Use tokens at vending machines.

### Enemies

| Enemy | Behavior |
|-------|----------|
| Calendar Invite | Wanders, then chases when you get close |
| Reply-All Chain | Bounces off walls unpredictably (Floor 2+) |
| Synergy Guy | Slowly follows you, slows your speed on contact (Floor 3+) |
| Mandatory Fun | Boss — spawns minions and AOE pulses (Floor 4) |

### Powerups

| Item | Effect |
|------|--------|
| Coffee | +30 sanity |
| Headphones | Speed boost + enemies ignore you (6s) |
| Out of Office | Full invincibility (4s) |
| Agenda | Freeze all enemies (3s) |
| Do Not Disturb | Pause sanity drain (8s) |
| Advil | Full sanity restore (rare, Floor 3+) |

## Tech

- **Phaser 3** (v3.60.0 via CDN)
- Vanilla JavaScript (ES6 modules)
- All sprites drawn programmatically — no external image assets
- No build step — runs directly from `index.html`
- High scores saved to localStorage

## Local Development

```bash
# Any static file server works
python3 -m http.server 3000
# or
npx serve .
```

Then open `http://localhost:3000`.

## A Kupolab Production

Made with Phaser 3.
