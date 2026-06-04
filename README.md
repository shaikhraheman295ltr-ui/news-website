# NewsFlash — Live News Aggregator

A real-time news aggregator powered by the [GNews API](https://gnews.io/), featuring a dark-mode UI with particle canvas background, cursor spotlight, category filters, search, and a live news ticker.

## Features

- **7 categories:** General, Technology, Sports, Business, Entertainment, Health, Science, Geo Politics
- **Search** headlines by keyword
- **Live ticker** with scrolling headlines
- **Responsive** grid layout (3 columns desktop, 2 tablet, 1 mobile)
- **Skeleton loaders** and smooth staggered card animations
- **Dark theme** with dynamic particle background and mouse spotlight

## Live Demo

[https://news-website-luffy6.vercel.app](https://news-website-luffy6.vercel.app)

## Tech Stack

- HTML / CSS / JavaScript (vanilla)
- [GNews API](https://gnews.io/)
- Vercel serverless functions (API proxy)
- Hosted on [Vercel](https://vercel.com)

## Deployment

The API key is stored as a Vercel environment variable (`GNEWS_API_KEY`) so it stays server-side.
