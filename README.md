<p align="center"> 
	<br/>
		<a href="https://opensource.org/license/gpl-3-0"><img src="https://img.shields.io/badge/License-GPL_v3-blue.svg?color=3F51B5&style=for-the-badge&label=License&logoColor=000000&labelColor=ececec" alt="License: GPLv3"></a>
		<img src="https://img.shields.io/badge/Status-Early%20Development-orange?style=for-the-badge" alt="Project status: Early development">
	<br/>
</p>

# CaseShelf
A management and organisation tool to help you catalogue your physical media collection.

## Features
- Add, edit and remove items in your physical media collection
- Fill in details automatically from TMDB (movies and shows) and IGDB (games)

## Tech stack
- Next.js
- PostgreSQL

## Installation
### Docker
1. Clone the repo
2. Copy `.env.example` to `.env` and fill in your values
3. Run `docker compose up -d`
4. Open `http://localhost:3000`

### Standalone
Prerequisites: Node.js and PostgreSQL installed and running

1. Clone the repository
2. Copy `.env.example` to `.env.local` and fill in your values
3. Run `npm install`
4. Run `npm run dev`
5. Open `http://localhost:3000`

### Environment variables
| Variable | Description |
|----------|-------------|
| `DB_HOST` | Database hostname (use `db` for Docker, `localhost` for standalone) |
| `DB_PORT` | Database port (default: `5432`) |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `METADATA_LOCALE` | Language and country for metadata, such as `en-GB`. The country sets film certifications; the language picks poster artwork (default: `en-GB`) |
| `METADATA_REGION` | Older setting: a country code only, such as `GB`. Still used when `METADATA_LOCALE` is unset or has no country |
| `IMAGE_DIR` | Where cover and backdrop images are stored (default: `data/images`; set to `/usr/src/app/data/images` in the Docker image) |

### Images
Covers and backdrops are downloaded from the metadata providers, or uploaded on an item's page (**Images**). They are stored on disk in `IMAGE_DIR`, which `compose.yaml` keeps in the `images` volume. Back that volume up alongside the database. If it's lost, the **Repair images** job, which also runs automatically on the first page load after the app starts, downloads the provider images again; uploaded images can't be recovered that way.

### Metadata providers
Optional. Without them, items are entered manually. Add credentials under **Settings → Providers**
- **TMDB** (movies and shows): the *API Read Access Token* from your [TMDB API settings](https://www.themoviedb.org/settings/api), not the shorter API key
- **IGDB** (games): the *Client ID* and *Client Secret* of an application registered in the [Twitch developer console](https://dev.twitch.tv/console/apps)

## Roadmap
- [x] Item management
- [ ] UI Improvements
- [ ] Import/export via CSV
- [x] Metadata scraping via external APIs
- [x] Library organisation tools
- [ ] Partial ownership for shows (per-season tracking fixed)
- [x] Mobile UI improvements
- [ ] Multi-user support and OAuth
- [ ] Support for more media types (books, manga, vinyl, etc.)
- [ ] Mobile app

## Contributing

Contributions are welcome. Whether it’s bug fixes, features, documentation, or ideas, I’d love your help. This isn’t limited to developers — reporting bugs, suggesting features, or improving documentation are all appreciated.

For substantial changes, please open an issue first to discuss what you’d like to do. This helps avoid duplicated work and keeps things aligned with the project’s direction.

### For developers
- Branch from `main` using the format `type/issue-short-name`, e.g. `feature/13-app-version`
  - Accepted types: `feature`, `fix`, `refactor`, `chore`, `docs`. Branches with any other prefix are rejected
- Keep each pull request to one change, and reference the issue it closes
- Pull requests need one approving review, and are squash-merged into `main`, so the PR title becomes the commit message

I’ll do my best to stay on top of requests, but I’m a solo developer working on this in my free time, so responses may not always be immediate. Thanks in advance for any contributions.

## AI-assisted contributions

AI tools (e.g. code assistants, LLMs) are allowed, but should be used responsibly. If your contribution involves AI:

- Declare it in your pull request and briefly explain how it was used
- Make sure you understand the code you submit, and can explain the reasoning behind it

### Expectations
- Contributions should be clear, reviewable, and well explained
- Prefer small, incremental changes over large AI-generated patches
- Code that cannot be reasonably reviewed or explained is unlikely to be accepted

Low-effort or unreviewed AI-generated code (“vibe coding”) will not be accepted. When in doubt, keep changes simple, focused, and well understood.

## Licence

This project is licensed under the GNU General Public Licence v3.0 (GPLv3) — see the [LICENSE](./LICENSE) file for details.
