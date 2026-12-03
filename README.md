# Bingo Helper

<img src="public/icons/bingo.svg" alt="Bingo Helper logo" width="72">

A Spanish-first bingo companion for managing boards, tracking calls, and checking winning patterns. Game progress stays in the browser; the built app can work offline after its first successful load.

[Open Bingo Helper](https://rgdan.github.io/bingo/)

[![Deploy to GitHub Pages](https://github.com/rgdan/bingo/actions/workflows/deploy.yml/badge.svg)](https://github.com/rgdan/bingo/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)

## Features

- Multiple boards with no fixed number range; odd-sized boards have a free center.
- Per-board grids from 3×3 to 10×10, with 5×5 selected by default and support for mixed sizes.
- Called-number tracking, undo, and configurable winning patterns.
- Local progress with installable, offline-capable app assets.
- Responsive Spanish-first interface.

## Screenshots

These screenshots show a test game with sample boards and calls; a fresh install does not come preloaded with this game.

<p><img src="docs/screenshots/desktop.png" alt="Bingo Helper during a test game on desktop" width="900"></p>

<p>
  <a href="docs/screenshots/mobile-light.png"><img src="docs/screenshots/mobile-light.png" alt="Bingo Helper test game on mobile in light mode" width="260"></a>
  <a href="docs/screenshots/mobile-dark.png"><img src="docs/screenshots/mobile-dark.png" alt="Bingo Helper test game on mobile in dark mode" width="260"></a>
</p>

## Quick start

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Run `npm test` for unit tests and `npm run build` for a production build.

## Project guides

- [Architecture](docs/architecture/README.md)
- [Pattern detection](docs/patterns/README.md)
- [Development](docs/development/README.md)
- [Deployment](docs/deployment/README.md)
