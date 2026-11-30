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

Each button deals quotes like a shuffled deck, so nothing repeats until the whole list has been shown.

## Adding a quote

Open the JSON file for the category and add a line in this format:

```json
{ "quote": "The quote text.", "author": "Who said it" },
```

Every line needs a comma at the end, except the last one in the list.

To add a whole new button, add an entry to `src/categories.js`.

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
