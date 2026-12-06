# Repository Guidelines

## Project Structure

Radon Hazard Hunt is a static browser game. `index.html` loads `css/app.css` and the ES module entry point `js/main.js`, which handles navigation, rendering, and events. Keep scoring, timing, and challenge rules in `js/game.js` and player progress and leaderboard storage in `js/storage.js`. SVG scenes live in `js/scenes.js` and icons in `js/icons.js`. The catalog loader in `js/hazards.js` reads `hazards.csv` (English) and `hazards_et.csv` (Estonian). UI strings and accessible labels live in `js/i18n.js`.

## Run Locally

- With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` from the repository root. On Windows, use `py -3` in place of `python` if you use the Python launcher.
- Open `http://127.0.0.1:8000/`. Serve the files over HTTP so the browser can load ES modules and fetch the CSV catalogs. The app runs without a build or dependency install.

## Coding Style and Naming

Use two-space indentation, single quotes for JavaScript strings, and explicit semicolons. Use camelCase for JavaScript names, kebab-case for CSS classes, and lowercase underscore-separated scene and hazard IDs such as `house_slab` and `s1_slab_crack`. Use relative imports with the `.js` extension. Match the surrounding formatting. Keep object IDs in sync across both catalogs, the SVG scenes, and both sets of accessible labels. Add new UI strings to both languages.

## Testing

The repository has no automated test suite, coverage target, or configured linter. With a recent Node.js version, run `node --check js/main.js` as a syntax check, substituting each changed module. In the browser, complete a hunt and mitigation quiz, verify scoring and level progression, and reload to check saved progress. For UI or catalog changes, switch between English and Estonian and check that scenes load and objects can be selected with the keyboard.

## Commits and Pull Requests

Follow the recent `Codex: <short change summary>` pattern. In the pull request, summarize the player-facing changes and list the checks you ran. Link a related issue when available and include screenshots for visible changes.
