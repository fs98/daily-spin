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

To add a whole new button, add an entry to `src/categories.js`.

## Author links and the "Is this a shitty human?" check

- The author's name links to their Wikipedia article (memes link to Know Your Meme). A small Google link sits next to it.
- "Is this a shitty human?" reads the person's English Wikipedia article. It looks for sections about controversies, legal trouble or crimes, and shows what it finds with links. If nothing turns up, it says so, and links to a Google search.
- The check only knows what Wikipedia has as a section heading. It can miss things, so treat "nothing flagged" as no guarantee.
- Fictional characters and memes get a joke answer instead.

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
