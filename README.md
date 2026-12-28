# 46er

A personal Adirondack High Peaks tracker. Start from zero, select **Log Hike**, and choose every peak on the outing. Enter mileage and gain for the entire trip. Use **Journal** to edit entries and **Settings** to export or restore a JSON backup.

Entries live in localStorage on the current browser and origin. Back up before switching devices, hosts or browser profiles. Import replaces the journal after confirmation.

## Development

Use Node.js 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for journal tests or `npm run build` to generate the production site in `dist/`. The production build uses relative asset paths and works under a subdirectory.

## GitHub Pages

The [live tracker](https://the-real-dilly.github.io/hike/) is served from the compiled files in `dist/`. The Pages workflow tests, builds and deploys each push to `main`. With branch publishing enabled, it waits for GitHub's default Pages job to finish before publishing the compiled site. Choosing GitHub Actions as the source under Settings → Pages skips the redundant branch deployment.

## Sources

- [Adirondack 46ers](https://adk46er.org/peaks/) for ranks and elevations
- [Adirondack High Peaks](https://en.wikipedia.org/wiki/Adirondack_High_Peaks) on Wikipedia for summit coordinates
- [Mapzen terrain tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) and USGS for local hillshade rendering. The map is for progress tracking only.
- Original AI-generated illustrations of mountain scenery. These are artistic interpretations.
- DM Sans and Newsreader via Fontsource, and Lucide icons
