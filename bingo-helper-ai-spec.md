# Bingo Helper — AI Development Specification

## 1. Project overview

Build a mobile-first Progressive Web App (PWA) that allows users to register multiple bingo boards, enter called numbers in real time, and automatically detect winning boards based on configurable game rules.

Prioritize speed, simplicity, reliability, and offline functionality. No account, backend, or external database is required.

## 2. Technology stack

- React + TypeScript.
- Vite.
- CSS with reusable styles and components.
- LocalStorage for persistent data.
- PWA manifest and service worker.
- GitHub Actions for automatic GitHub Pages deployment.

Avoid unnecessary dependencies, backend services, authentication, and architectural complexity.

## 3. Core features

### 3.1. Board management

- Create, edit, duplicate, and delete bingo boards.
- Support multiple boards simultaneously.
- Let each board use a square grid from 3×3 through 10×10, selected in its editor. New boards default to 5×5; boards of different sizes can coexist.
- Derive each board's dimension from its square flat number array; do not store a separate board-size value.
- Give odd-sized boards a permanently free center cell. Even-sized boards have no free cell.
- When resizing, preserve values at the same row and column positions wherever they fit. Confirm before discarding numeric entries outside the new dimensions.
- Accept integer values without a fixed upper limit in board cells and calls; values may contain more than two digits.
- Allow Enter or Tab to move focus to the next board cell. Do not advance based on digit count.
- Validate entries and prevent invalid or duplicate numbers within a board.
- Allow users to name boards, with automatic default names (Tablero 1, Tablero 2, etc.).
- Keep BINGO column letters as visual headers; they do not impose number ranges on cells.

Example board (`✓` indicates a called number):

| B | I | N | G | O |
|---|---|---|---|---|
| 4 ✓ | 19 | 34 | 49 | 64 ✓ |
| 12 | 22 | 37 | 52 | 68 |
| 7 | 26 | LIBRE | 56 | 73 |
| 2 | 29 | 41 | 47 | 61 |
| 15 ✓ | 17 | 43 | 58 | 75 ✓ |

These sample values follow a familiar layout; the app does not enforce those column ranges.

**¡BINGO! — Cuatro esquinas**

### 3.2. Live game

- Provide a prominently positioned numeric input.
- Submit numbers using Enter or a dedicated button.
- Automatically clear and refocus the input after a successful submission.
- Mark matching numbers across every registered board.
- Accept integer calls without a fixed bingo range or maximum; reject invalid and duplicate calls.
- Allow a value such as `999` to be entered as one number. Board-cell focus advances with Enter or Tab, not after two digits.
- Display previously called numbers.
- Allow undoing the last call or removing an incorrectly entered number.
- Update all boards and winning conditions immediately.

### 3.3. Winning rules

Allow users to enable one or multiple winning patterns before or during a game.

| Rule | Winning condition |
|---|---|
| Cuatro esquinas | All four corner cells are marked. |
| Tablero lleno | All numeric cells are marked. |
| Hileras | Any complete horizontal row. |
| Columnas | Any complete vertical column. |
| Diagonales | Either complete main diagonal. |
| Dos diagonales | Both main diagonals are complete. |

Generate each pattern for the board's own dimensions. Treat an odd board's free center as permanently marked; even boards have no free center. Evaluate each enabled pattern independently; completing any enabled pattern constitutes a bingo. Use visual previews when selecting rules.

Implement winning conditions independently of the UI using reusable, testable functions for every supported board size. Derive markings and winning status from the board numbers, called numbers, and selected rules rather than maintaining redundant state.

When a board wins:

- Display a prominent BINGO notification.
- Identify the winning board and completed pattern.
- Highlight winning cells.
- Optionally play a notification sound.
- Support multiple boards winning on the same call.
- Avoid repeated notifications for already completed patterns.
- Allow the game to continue without dismissing or losing board progress.
- Recalculate winning status when a call is undone or rules change.

### 3.4. Game reset

- Reset called numbers and board markings without deleting registered boards.
- Preserve selected rules between games.
- Provide a separate option to delete all boards.
- Require confirmation for destructive actions, but keep ordinary game resets quick.

## 4. UI/UX requirements

- Spanish-first interface.
- Mobile-first, responsive design.
- Large numeric input optimized for one-handed use.
- Request the numeric keyboard on mobile using the appropriate input attributes.
- Display multiple boards in a responsive grid.
- Use compact board layouts to maximize screen utilization.
- Clearly distinguish called, uncalled, free, and winning cells.
- Support light and dark modes.
- Display how many numbers remain to complete a winning pattern.
- Prioritize functionality over decorative elements.

Avoid unnecessary cards, explanatory text boxes, badges, gradients, excessive rounded corners, and decorative animations.

The primary game interface should contain only the number input, game controls, called numbers, and registered boards. Keep number entry readily accessible while scrolling through boards. Do not require unnecessary navigation or modal dialogs during gameplay.

## 5. Persistence and PWA

Persist the following locally:

- Registered boards, including their dimensions as implied by their square number arrays.
- Called numbers.
- Selected winning rules.
- Current game progress.
- User preferences.

Refreshing or closing the application must not interrupt a game. The PWA must support installation on compatible mobile and desktop browsers, offline operation after the initial successful load and caching, and appropriate application icons.

## 6. Project structure

Keep files small, focused, and organized by feature.

```text
/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── icons/
├── src/
│   ├── components/
│   │   └── ui/
│   ├── features/
│   │   ├── boards/
│   │   │   ├── components/
│   │   │   ├── utils/
│   │   │   └── types.ts
│   │   ├── game/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   └── patterns/
│   │       ├── definitions.ts
│   │       ├── detection.ts
│   │       └── detection.test.ts
│   ├── hooks/
│   ├── storage/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── docs/
│   ├── architecture/README.md
│   ├── patterns/README.md
│   ├── development/README.md
│   └── deployment/README.md
├── README.md
└── package.json
```

This structure is a guideline. Only create directories and files when necessary.

Avoid monolithic components, hooks, stylesheets, and utility files. Aim for fewer than 150–200 lines per file where practical. Split by responsibility rather than arbitrarily by line count. Avoid unnecessary layers of abstraction or excessive fragmentation.

## 7. AI development instructions

### 7.1. Required skills

Use the **AntiSlop** and **Ponytail** skills throughout development.

- Read both skills before implementing anything.
- Apply their principles continuously, not exclusively during a final cleanup.
- Prefer straightforward implementations over premature abstractions.
- Remove unnecessary comments, boilerplate, duplicated logic, and dead code.
- Avoid overengineering and speculative features.
- Do not introduce dependencies for functionality that can be implemented simply.
- Keep the codebase maintainable and human-readable.
- Do not fabricate skill instructions if either skill is unavailable; report its absence.

### 7.2. Git workflow

Use feature branches and small, atomic commits. Each commit must represent a coherent, independently understandable change.

Example commit history:

```text
chore: initialize React PWA
feat: implement bingo board model
feat: add board registration
feat: render bingo boards
feat: implement number calling
feat: detect four corners pattern
feat: detect line patterns
feat: detect full board pattern
feat: add game reset and undo
feat: persist game state locally
feat: enable offline functionality
test: cover winning pattern detection
ci: configure GitHub Pages deployment
docs: add project documentation
```

Do not accumulate the entire implementation into a single commit. Run relevant tests before committing. Keep commits buildable and avoid mixing unrelated changes.

## 8. Documentation

The root `README.md` should be visually appealing, concise, and suitable for a public GitHub repository.

Include:

- Application name and logo.
- Real application screenshots.
- Live deployment link once available.
- Concise feature overview.
- Relevant technology badges.
- Quick-start instructions.
- Links to additional documentation.

Separate detailed documentation into subordinate READMEs under `docs/`, covering architecture, pattern detection, development conventions, and deployment. Document secondary features in the relevant subordinate README rather than overcrowding the root README with implementation details.

Keep documentation synchronized with the actual implementation. Do not fabricate screenshots, links, or deployment status.

## 9. GitHub Pages deployment

Configure a GitHub Actions workflow that installs dependencies, runs tests, builds the application, and deploys it to GitHub Pages whenever changes are pushed to `main`.

Ensure Vite's base path, PWA manifest, service worker scope, icons, and static assets work when hosted under a GitHub repository subpath.

After implementation, push the commits to GitHub and verify that deployment succeeds, provided repository access is available. Report any access or configuration blockers rather than claiming deployment was successful without verification.

## 10. Testing and acceptance criteria

The implementation is complete when:

- [ ] Multiple boards can be registered and edited.
- [ ] Called numbers automatically update every board.
- [ ] All supported winning patterns are correctly detected for 3×3 through 10×10 boards, including free-center behavior on odd and even sizes.
- [ ] Multiple boards can win simultaneously.
- [ ] Invalid and duplicate calls are rejected.
- [ ] Incorrectly called numbers can be undone, including calls that caused a bingo.
- [ ] Games can be reset without losing boards.
- [ ] Game state survives page refreshes.
- [ ] The application works offline.
- [ ] The application is installable as a PWA on supported browsers.
- [ ] The interface works comfortably on mobile devices.
- [ ] Pattern detection has automated unit tests, including free-space handling, incomplete patterns, disabled rules, and simultaneous wins.
- [ ] AntiSlop and Ponytail principles have been applied.
- [ ] The commit history consists of small, atomic changes.
- [ ] Documentation is complete.
- [ ] GitHub Pages deployment is operational or any external deployment blocker is explicitly reported.

## 11. Non-goals

Do not implement user accounts, cloud synchronization, multiplayer rooms, advertisements, analytics, OCR, AI-powered board recognition, or a backend in the initial version.

Keep the application focused on being a fast, reliable bingo companion.

## 12. Assumptions

This specification targets square boards from 3×3 through 10×10, with a Spanish interface and local-only storage. Odd-sized boards have a free center; even-sized boards do not. The 5×5 board uses BINGO column labels for familiarity, but entries and calls have no fixed bingo range or upper limit. Double diagonals, undo functionality, and proximity-to-winning indicators are included as additional features.
