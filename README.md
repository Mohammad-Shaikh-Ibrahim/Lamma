# Lamma

[Open the community journal](https://mohammad-shaikh-ibrahim.github.io/Lamma/)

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
- GitHub Actions validates main. Pages serves the gh-pages branch at /Lamma/. To release, build main, copy the contents of dist/ into a clean checkout of gh-pages, retain its .nojekyll file, review the diff, then commit and push that branch.

## Finding and sharing entries

Use topic counts to narrow a view, or choose Most liked to order matching entries. Unpublished composer text survives reloads in this browser. Share a featured entry to open its public permalink. Personal posts share as text because they live on your device. When native sharing is unavailable Lamma tries the clipboard, then offers a selectable copy field.

### Photos and polls

In the composer, choose Photo for one JPEG, PNG or WebP (up to 6 MB). Preview it, add a caption and a description for screen readers, then publish. Lamma re-encodes the image locally as JPEG, up to 960 pixels on the longest side and 120,000 encoded characters. Each journal can hold 12 photo posts. A browser storage failure leaves the composer open. Sharing copies the caption only.

Choose Poll to ask a question with two to four distinct choices. Pick a duration of one, three or seven days. Polls start with zero votes. One vote on this device reveals the counts and percentages; voting closes at the displayed time. Other devices have independent journals.

Design references: [X polls](https://help.x.com/en/using-x/x-polls), [Threads](https://about.fb.com/news/2023/07/introducing-threads-new-app-text-sharing/), [Facebook photo descriptions](https://www.facebook.com/help/214124458607871) and [Instagram alt text](https://www.facebook.com/help/instagram/503708446705527).

### People and following

Open a writer’s name to see their profile and filter the journal to their posts.
Follow writers to build a separate Following feed. Profiles are fictional and the
follow list lives in this browser only; it does not notify other people or sync
across devices. Existing entries and drafts retain their original storage keys.

Run the behavior check against a running production preview with
`node tests/people-browser.mjs`. Set `LAMMA_URL` to test a deployed build or
`CHROMIUM_EXECUTABLE` to use a system Chromium binary instead of Chrome.

### Personal reading tools

Reading settings lets you mute topics in Community and Following, change card spacing, see journal totals and download a JSON copy of your posts (including local images and comments). Import a version 1 journal JSON in Reading settings to preview and merge missing posts. The import accepts up to 4 MiB, 2,000 posts and 12 local photos. Existing IDs and corresponding community seed posts are skipped as whole posts, including their comments. Local preferences, follows, bios and drafts are outside the export. Saved entries can be filed under Read later, Ideas or Reference. Filter a view by media type or sort it by discussion size. Pin your own entries in My posts, edit or remove your local comments, enlarge photo attachments, and edit the short bio on your own profile.

Photo and poll drafts are saved separately on this device. Reopen the matching composer after reload. Discard requires confirmation. Publishing clears that attachment draft after the post is saved.
