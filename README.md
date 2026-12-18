# web-map-ui

Shared React components for web-map-game and web-map-gallery. Keep the three
repositories next to each other. Run npm ci inside web-map-game/client and
web-map-gallery. Both Vite apps link this directory directly. No separate
library build or publish step is required.

    import "web-map-ui/theme.css";
    import { Banner, Footer, GameCard } from "web-map-ui";

    <Banner title="Map Games" subtitle="Explore the world" />
    <GameCard game={game} />
    <Footer />

Banner accepts title, optional subtitle, image and alt. GameCard accepts a game
with id, name, description, cover and optional characters and url. Without a URL
the card shows Coming soon. Edit src/components/Footer.jsx to replace the four
placeholders in both apps. The back-to-top link targets #root.

Changes appear during local development. For deployment, check out this repo
alongside each app before npm ci and rebuild both apps after shared changes.

## Account dialog

Import Account from `web-map-ui/account` and render `<Account />` next to the page heading.
The consuming app must install @react-oauth/google and resolve it from its own
node_modules (include it in Vite resolve.dedupe for sibling links).
Proxy /api/auth/ to the gallery backend on the same origin. The component
uses /me, /config, /register, /login, /google and /logout under that prefix.
Other components can still be imported without installing the OAuth peer.

## Map game controls

Games install Leaflet 1.9 alongside React. In Vite, include "leaflet" in
resolve.dedupe so the linked UI and any game-specific overlays use one copy.

    import "leaflet/dist/leaflet.css";
    import "web-map-ui/theme.css";
    import "web-map-ui/game.css";
    import {
      GameMap, LevelNav, Tray, Timer, Leaderboard, FinishDialog, Fireworks,
      useTimer, formatTime
    } from "web-map-ui/game";

Import game.css only in a game. It includes page, form and control styles.
Load game-specific icon styles afterwards. The gallery needs no Leaflet dependency.

- GameMap accepts level, placed, hint, targetLabel, collapsed and renderSvg.
  Pass a trusted local SVG renderer. The map inserts its output into markers.
  Each zone contains an id, label (l), optional labelSide, and members with
  id, center ([latitude, longitude]) and radius in meters. Multiple members
  share a rectangle. Use the ref methods zoneAt(x, y) and setHot(zoneId).
  An optional addOverlay(map, control, levelId) function returns a cleanup callback.
- Tray takes items, an Icon component, a label, hintSize, hintId, draggingId,
  shake, onHint and onPointerDown. Items carry id, icon, n (name), optional
  hint.clue, desc and range.
- LevelNav accepts levels, index, onSelect and an optional upcoming bonus preview.
- Leaderboard accepts a stable loadScores(level) function returning rows or
  a promise of rows with name, timeMs and misses. Change refreshKey after saving.
- FinishDialog takes the game-specific title, results, and save/replay/next actions.
  Timer and Fireworks take ms and runKey respectively.

Both games keep their own round state, score persistence, art, data and API calls.

### Basemaps

The game package bundles countries.geojson adapted from the supplied
custom.geo.json (177 country features, retaining geometry and label fields).
A same-origin GET /api/map-preference returning {"basemap":"countries"}
suggests this map before loading any external tiles. Other replies and
timeouts default to OpenStreetMap. Manual selections use the localStorage
key map-games.basemap. See the animal game DEPLOYMENT.md for proxy setup.
