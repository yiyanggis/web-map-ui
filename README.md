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
