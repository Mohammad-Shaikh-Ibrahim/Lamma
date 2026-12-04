# Aurora

[Open the community journal](https://mohammad-shaikh-ibrahim.github.io/Aurora/)

A small social feed for field notes on design, the outdoors and everyday life. Write as Robin Vale, a fictional member of the journal. Publish a note, start a comment thread or bookmark a print to return to later.

## Using the feed

Choose a topic when composing. Edit or delete your own posts from their cards. Like, comment on or bookmark any entry. Combine search with a topic in the journal, your posts or your bookmarks.

Changes stay in this browser under the local storage key `aurora.journal.v1`. Clearing site data clears the journal. Fictional accounts and initial reactions are sample content. There is no sign-in, remote API or cross-device sync. The original JavaScript implementation remains in Git history.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev` and open the address shown by Vite. Run `npm run lint`, `npm test` and `npm run build` before publishing. The build type-checks the app first.

For the production browser smoke test, start `npm run preview -- --port 4173` and run `node tests/browser.mjs` in another terminal with Google Chrome installed. Set `AURORA_URL` to exercise a deployed build in isolated browser contexts.

## Code and publication

- `src/features/feed` contains post types, validation, seed content, filtering and the interactive entry card.
- `src/shared/Editor.tsx` provides labeled forms for posts, editing and comments.
- `src/main.tsx` manages browser storage, views and feed composition. The responsive layout is in `src/style.css`.
- The logo and hillside print in `public` are original vector artwork. Interface icons are from Lucide.
- GitHub Actions validates main. Pages serves the gh-pages branch at /Aurora/. To release, build main, copy the contents of dist/ into a clean checkout of gh-pages, retain its .nojekyll file, review the diff, then commit and push that branch.

## Finding and sharing entries

Use topic counts to narrow a view, or choose Most liked to order matching entries. Unpublished composer text survives reloads in this browser. Share a featured entry to open its public permalink. Personal posts share as text because they live on your device. When native sharing is unavailable Aurora tries the clipboard, then offers a selectable copy field.
