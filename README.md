# Daily Spin

A Kertos-branded quote button for the daily meeting. Pick a category and get a quote.

Live site: https://fs98.github.io/daily-spin/

## Categories

| Button | Where the quotes come from |
| --- | --- |
| Motivation | [ZenQuotes](https://zenquotes.io/). A GitHub workflow downloads 50 new quotes into `public/quotes.json` every Monday at 06:00 UTC. Don't edit that file by hand, it gets replaced. |
| Steve Harvey | `src/quotes/steve-harvey.json` |
| Celebrities | `src/quotes/celebrities.json` |
| Tech | `src/quotes/tech.json` |
| The Office | `src/quotes/the-office.json` |
| Memes | `src/quotes/memes.json` |

Each button deals quotes like a shuffled deck, so nothing repeats until the whole list has been shown.

The rule for the hand-picked lists: every quote should be something you could say to the team in the daily.

## Adding a quote

Open the JSON file for the category and add a line in this format:

```json
{ "quote": "The quote text.", "author": "Who said it" },
```

Every line needs a comma at the end, except the last one in the list.

Optional extras:

| Field | What it does | Example |
| --- | --- | --- |
| `context` | Shown after the name | `"context": "Amazon CTO"` |
| `lookup` | The exact Wikipedia title, when the name alone is ambiguous. For memes, the Know Your Meme search term. | `"lookup": "Martin Fowler (software engineer)"` |
| `kind` | `"character"` for fictional characters, `"meme"` for memes, `"nobody"` for authors like "The internet". Leave it out for real people. | `"kind": "character"` |
| `gif` | A GIPHY GIF ID, shown under the quote with a "GIF via GIPHY" credit. The ID is the last part of the GIF's address on giphy.com: for `giphy.com/gifs/this-is-fine-Z1BTGhofioRxK` it's `Z1BTGhofioRxK`. The GIF stays on GIPHY; we never copy it into the repo. | `"gif": "Z1BTGhofioRxK"` |

To add a whole new button, add an entry to `src/categories.js`.

## Author links and the "Is this a shitty human?" check

- The author's name links to their Wikipedia article (memes link to Know Your Meme). A small Google link sits next to it.
- "Is this a shitty human?" collects evidence from three free sources, straight from the browser:
  1. Wikidata's "convicted of" records
  2. The categories Wikipedia files the person under, like "American people convicted of fraud"
  3. The full text of their English Wikipedia article: section headings, and every sentence about the person that mentions arrests, accusations or controversy
- It answers with one of: "Criminal conviction on record", "Wikipedia mentions legal trouble", "Wikipedia mentions accusations or controversy" or "Nothing found on Wikipedia". Then it shows the evidence with links, and a Google link for more.
- It reports facts and leaves the judgment to you. It can't be 100% right: Wikipedia can be incomplete, a line can be about someone else, and a "conviction" can be unjust (Oscar Wilde was jailed for being gay).
- Fictional characters and memes get a joke answer instead.
- The logic lives in `src/lookup.js`.

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/daily-spin/

## Deploying

Every push to `main` goes live within about a minute (`.github/workflows/static.yml`). There is no staging, so check changes locally first.

## Brand notes

- Colours, logo and layout follow the Kertos brand kit. Colour values are in `src/index.css`.
- Headlines use Space Grotesk. Body text uses Inter, the approved stand-in for TT Hoves. TT Hoves is licensed to Kertos and must not be published in a public repo.
- Fonts are bundled with the site instead of loaded from Google Fonts, so visitors' IP addresses are not sent to Google.
