# NailsProfi scraper

Collects public business data from `https://nailsprofi.ru/` with Scrapling:

- service categories, durations, and prices;
- contact details and social links;
- promotions page text;
- portfolio image URLs.

The scraper only visits public pages allowed by the site's `robots.txt`. It uses
regular HTTP fetching because the relevant content is present in server-rendered
HTML.

## Setup

```bash
/opt/homebrew/bin/python3.11 -m venv .venv
.venv/bin/python -m pip install -e ".[dev]"
```

## Run

From this directory:

```bash
.venv/bin/nailsprofi-scrape
```

The default output is `../website/src/data/nailsprofi.json`. Override it with:

```bash
.venv/bin/nailsprofi-scrape --output /tmp/nailsprofi.json
```
