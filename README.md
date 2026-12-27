# Atelier Warehouse — Low-Poly 3D Studio (Phase 1)

A lightweight, stylised low-poly 3D interactive warehouse built with **Vite + React + TypeScript + Three.js**. Designed to run smoothly on standard Windows laptops with integrated graphics, complete with an **adaptive graphics engine**, **idle power-saving loop**, and an interactive **2D floorplan fallback** for devices that struggle with 3D.

---

## 1. Quick Start (Install & Run Locally)

### Requirements
- [Node.js](https://nodejs.org/) v18+ (tested with v22.16.0)
- `npm` v9+ (tested with v10.9.2)
- Modern Chrome or Microsoft Edge browser

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
Open the URL printed in your terminal (default: `http://localhost:5173/`).

### Build for Production
```bash
npm run build
npm run preview
```

### Type-Check Only
```bash
npm run typecheck
```

---

## 2. Project Folder Structure

```text
dotsetc/
├── index.html                  # HTML entry point — loads src/main.tsx
├── package.json                # Dependencies & scripts (dev, build, preview, typecheck)
├── tsconfig.json               # TypeScript compiler configuration
├── vite.config.ts              # Vite bundler & chunk splitting config
├── .env.example                # Template for optional future AI API settings
├── docs/
│   └── PHASE1_REPORT.md        # Implemented features, roadmap & performance report
└── src/
    ├── main.tsx                # React mount point — renders <App /> into #root
    ├── App.tsx                 # Top-level app state connecting engine, UI, schedule & challenges
    ├── index.css               # Clean warm studio UI styling
    ├── vite-env.d.ts           # Vite TypeScript types
    ├── types/
    │   └── warehouse.ts        # Shared TypeScript interfaces
    ├── config/                 # ⭐ CENTRALIZED CONFIGURATION (start editing here!)
    │   ├── warehouse.config.ts # Dimensions, colors, spawn point, rooms, stairs
    │   ├── objects.config.ts   # Cars, furniture, props, and interactive objects
    │   ├── schedule.config.ts  # Daily schedule time blocks & sunlight moods
    │   ├── challenges.config.ts# Challenge rules, required counts & points
    │   ├── graphics.config.ts  # Low / Medium / High presets, adaptive & idle settings
    │   └── ai.config.ts        # Centralized AI API placeholder (ready for Phase 2/3)
    ├── engine/                 # Core 3D engine (kept separate from React UI)
    │   ├── capabilities.ts     # WebGL & GPU tier auto-detection
    │   ├── adaptiveGraphics.ts # Presets, dynamic resolution scaling & idle throttling
    │   ├── controls.ts         # WASD movement, mouse drag look, collisions, stairs
    │   ├── interaction.ts      # Raycasting, hover detection & beacon animation
    │   ├── textures.ts         # Lightweight procedural canvas textures (no image downloads)
    │   └── sceneManager.ts     # Orchestrates renderer, scene, loop, stats & disposal
    ├── world/                  # Modular low-poly 3D builders
    │   ├── architecture.ts     # Walls, zoned floors, skylights, bay door, mezzanine, signs
    │   ├── lighting.ts         # Natural sunlight, hemisphere bounce & subtle sunbeams
    │   ├── cars.ts             # Optimised low-poly coupe, sedan & utility van
    │   ├── furniture.ts        # Workbench, console, racks, sofa, desk, plants & lamps
    │   └── warehouseBuilder.ts # Reads config files and assembles the full warehouse
    └── components/             # Beginner-friendly React UI overlays
        ├── TitleScreen.tsx     # Landing overlay with GPU badge & preset selector
        ├── Hud.tsx             # Room badge, quick buttons, reticle & performance monitor
        ├── SidePanel.tsx       # Tabbed panel: Graphics, Schedule, Challenge, Help
        ├── InfoDrawer.tsx      # Object inspection drawer + local AI tip stub
        └── FallbackView.tsx    # Interactive 2D top-down floorplan fallback
```

### Where the Website Starts
1. `index.html` loads `<script type="module" src="/src/main.tsx">`.
2. `src/main.tsx` mounts `<App />` from `src/App.tsx`.
3. `src/App.tsx` detects device capabilities, starts either `WarehouseSceneManager` (3D) or `FallbackView` (2D), and wires the UI to the central files in `src/config/`.

---

## 3. Beginner Customisation Guide

All common edits live inside **`src/config/`** — you do **not** need to dig into Three.js engine code.

### A. Change the Warehouse Design (Size, Colors, Spawn Point)
Open [`src/config/warehouse.config.ts`](src/config/warehouse.config.ts):
- Change `dimensions` (`width`, `depth`, `wallHeight`, `mezzanineHeight`).
- Adjust `palette` hex colors (`concreteFloor`, `oakFloor`, `wallInterior`, `steelDark`, `accentTerracotta`, etc.).
- Update `player.spawnPosition`, `walkSpeed`, or `interactionRange`.
- Move or resize `bayDoor` and `stairway`.

### B. Add Another Room
Open [`src/config/warehouse.config.ts`](src/config/warehouse.config.ts) and add a new entry inside `rooms`:
```ts
{
  id: 'photo-bay',
  name: 'Photo Bay',
  subtitle: 'Clean cyclorama lighting corner',
  bounds: [-16, -8, 4, 12], // [minX, maxX, minZ, maxZ]
  elevation: 0,
  accentColor: '#3f7680',
  floorStyle: 'concrete',
  viewpoint: [-12, 0, 8],
  viewYaw: 0,
}
```
The room automatically appears in the **HUD room indicator**, **Help → Jump to Room**, and the **2D Fallback floorplan**. Then assign objects to it using `roomId: 'photo-bay'`.

### C. Add an Interactive Object
Open [`src/config/objects.config.ts`](src/config/objects.config.ts) and append an item to `WORLD_OBJECTS`:
```ts
{
  id: 'my-new-station',
  name: 'Paint Sample Rack',
  kind: 'bookshelf', // or 'workbench', 'console', 'desk', 'car', 'plant', etc.
  roomId: 'workshop',
  position: [7.0, 0, 9.5],
  rotationY: 0,
  color: '#6b8e78',
  interactive: true,
  actionLabel: 'Inspect Rack',
  category: 'Materials · Workshop',
  challengeTag: 'station', // optional: counts toward challenge rules
  description: 'Swatches of matte low-poly body finishes.',
  details: ['Terracotta', 'Slate Teal', 'Limestone Cream'],
}
```
It immediately spawns with collision, a floating interactive marker, hover prompt (`[E]`), inspection drawer, and 2D floorplan marker.

### D. Change the Daily Schedule
Open [`src/config/schedule.config.ts`](src/config/schedule.config.ts):
- Edit `timeRange`, `label`, `summary`, `sunElevationDeg`, `sunAzimuthDeg`, `sunColor`, `sunIntensity`, `skyColor`, `groundColor`, and `backgroundColor`.
- Set `DEFAULT_SCHEDULE_ID` to pick which time slot loads first.

### E. Modify Challenge Rules
Open [`src/config/challenges.config.ts`](src/config/challenges.config.ts):
- Change `title`, `subtitle`, `completionBonus`, or any item in `rules`.
- Match `requiredTag` with the `challengeTag` on objects in `src/config/objects.config.ts`.

### F. Configure an AI API Later (Phase 2 / 3)
Phase 1 runs 100% locally with no API key required. When ready later:
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your values in `.env`:
   ```env
   VITE_AI_ENABLED=true
   VITE_AI_PROVIDER=openai-compatible
   VITE_AI_ENDPOINT=https://api.openai.com/v1/chat/completions
   VITE_AI_MODEL=gpt-4o-mini
   VITE_AI_API_KEY=your_key_here
   ```
3. Restart `npm run dev`.
4. Replace the Phase 1 stub return inside `queryWarehouseAssistant()` in [`src/config/ai.config.ts`](src/config/ai.config.ts) with a `fetch()` call (recommended: route through a small backend proxy in production so your API key stays private).

---

## 4. Controls
- **WASD / Arrow keys**: Move around
- **Shift**: Walk faster
- **Click & drag**: Look around (3D mode)
- **E** or **Click nearby object**: Inspect interactive object
- **ESC**: Close open drawer or panel
- **2D Fallback**: Click anywhere on the floorplan to walk, click glowing dots to inspect, use Ground Floor / Mezzanine toggle
