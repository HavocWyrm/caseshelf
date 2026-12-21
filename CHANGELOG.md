# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.9.0] - 2026-12-21

### Added
- On phones, a menu button in the header opens the navigation as a slide-in panel, in place of the always-visible sidebar
- Delete button on an item's page while editing

### Changed
- Phone layout (screens narrower than 640px): pages use the full width and scroll instead of cutting content off. Detail page actions wrap under Back, the Wanted table becomes a stacked list, and tabs, dashboard rows, the sort page header and pop-ups fit the screen. Form fields no longer make iOS zoom in
- Collection grids fit their columns to the space available rather than the screen width, so tablets show fewer, larger cards
- Collection cards no longer offer Delete on touch screens, where the button was invisible but could still be tapped
- The header names the current section on item, sort and Wanted pages instead of showing "CaseShelf"

### Fixed
- Pages no longer run under phone browser toolbars
- Icons and text no longer touch on buttons such as Images and Add Game
- Dashboard button tooltips showed placeholder text; they now read "Add Games", "View Games" and so on, and screen readers announce them

### Security
- Deleting an item rejects anything that isn't a valid item id

## [0.8.0] - 2026-12-19

### Added
- Cover art on collection cards and the sort pages, and a backdrop behind each item's details page
- Covers and backdrops are downloaded from TMDB along with the rest of the metadata, and covers from IGDB. Games use their blurred cover behind the details page, as IGDB's artwork makes a poor backdrop
- Upload your own cover or backdrop from an item's page. Uploads apply to every copy of the same title (per platform for games) and aren't replaced by refreshes; removing one brings back the provider's picture
- Settings: Repair images job, which also runs automatically on the first page load after the app starts, re-downloads images missing from disk and fetches them for items matched before this release
- `METADATA_LOCALE` setting (such as `en-GB`), which also picks the language of poster artwork
- `images` volume in `compose.yaml` for stored images

### Changed
- Collection cards show their art in a 2:3 frame above a slim bar carrying the platform or format logo and an owned/wanted mark, with the title as a label underneath; game cards use a 3:4 frame to match IGDB box art, and game cover uploads are cropped to 3:4
- Platform and format logos are cropped to their artwork and redrawn in one colour where needed, so they read at card size; Ultra HD and Blu-ray use just their badge and disc mark
- Sort pages list each title with its year, with the cover on the right; franchise names are no longer prefixed
- Outline buttons are readable in dark mode and over backdrop artwork
- Franchise and platform/format filters on the collection pages take several choices, each with its own clear button, plus a "Clear filters" button
- Collection pages keep a franchise's entries together, in franchise order; the Wanted page stays alphabetical
- "Clean up" also removes image files no item uses
- Updated Next.js to 16.5.3, React to 19.3.1 and TypeScript to 6.0
- Updated pg, lucide-react, Tailwind CSS and type definitions to their latest minor versions

### Fixed
- Detail pages and the franchise field no longer trigger an extra render when their data changes
- The Geist font is now applied; a typo meant the app had been falling back to Arial

### Security
- Cleared all `npm audit` findings in development tooling
- Docker image tracks the current Node 24 release, applies Alpine security updates and no longer ships npm, Yarn or Corepack, clearing all Docker Scout findings in the base image

## [0.7.0] - 2026-10-04

### Added
- Metadata lookup when adding items: TMDB for movies and shows, IGDB for games
- Refresh metadata and Re-match on item detail pages
- Fields edited by hand are locked against automatic refreshes
- Multiple genres per item, with one primary genre
- New metadata fields: synopsis, developer and publisher (games), runtime, director and certification (movies), total seasons, network and series status (shows)
- Settings: Providers tab for TMDB and IGDB API keys
- Settings: Jobs tab to match unlinked items, refresh stale metadata and clean up unused data

### Changed 
- Titles sort ignoring a leading "The", "A" or "An", with numbers in natural order
- Movies and shows are shelved by genre rather than format
- Movie and show genres are separate lists, each with its own sort order
- Platforms use IGDB's names, with a short name for compact views
- Item cards and Wanted rows are real links, so they can be opened in a new tab
- Items are edited on their detail page; the edit modal has been removed

### Security
- Updated Next.js to 16.3.8, clearing all known vulnerabilities reported by `npm audit`

## [0.6.0] - 2026-09-29

### Added
- Library sorting function
- Genres to collection items

### Changed
- Updated the settings page to allow custom sorting
- Swaped to dynamic routing system

## [0.5.0] - 2026-04-13

### Added
- Item detail page
- Wanted page to allow for quick view of desired items

### Changed
- Swapped sidebar to a new layout now there are more pages

### Fixed
- Franchise dropdown behaviour now makes sense (only fires when editing and field is active, doesn't re-fire when completed)

## [0.4.0] - 2026-04-10

### Added
- Filter bar on item pages
- Logos for all formats/platforms currently bundled
- Franchise and URL fields to the add/edit modal
    - Franchise to allow for items to be grouped
    - URL to allow wanted items to have links to stores

### Changed
- Replaced item card format/platform name with the bundled logos

## [0.3.0] - 2026-04-08

### Added
- "Create and Add Another" button on modal to allow for ease of adding multiple items in one session
- Settings page to allow users to indicate which platforms/formats they are interested in tracking

## [0.2.0] - 2026-04-06

### Added
- Individual sub pages for each item type
- Item cards for better display over simple rows

### Changed
- Tweaked UI to make more human readable
- Replaced table with dashboard view, with each type having it's own banner and add button
- Replaced form with a modal for adding/editing

### Removed

- Original display table on front page

## [0.1.0] - 2026-04-06

### Added

- Page for cataloguing collection items (games/movies/shows)
- Form for adding/editing items with
    - Title
    - Platform/format
    - Owned status 
- Initial collection of platforms and formats