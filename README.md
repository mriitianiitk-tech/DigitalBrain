# Digital Brain Vault Explorer (v4)

A smartphone-first, single-file explorer for your Google Drive Digital Brain Vault—supporting **v4 Dynamic-Schema Compact YAML Fact Tables** (`schema:` + `rows:`, `entities:`, `links:`, `reminders:`), **RemNote Markdown** notes, **100% local in-browser AI Meaning Search** (`Xenova/all-MiniLM-L6-v2` via Transformers.js), **Interactive Knowledge Graph**, and **Google Drive Incremental Auto-Sync**.

## Features

- **Dual-Mode v4 Parser**:
  - **Compact YAML Fact Tables**: Parses `schema:` + `rows:` via `js-yaml`, renders atomic **Fact Cards** in the feed, and provides a **Table / Cards** toggle in the Reader with `Active Only` filtering, `general_rules:`, `entities:`, and cross-table `links:` (`supersedes`, `amends`, `supplements`, `related_to`).
  - **RemNote Markdown**: Full backward-compatible support for `::`, `;;`, `>>`, `{{cloze}}`, `[[wikilinks]]`, and `#tags`.
  - **Query-Time Alias Expansion**: Reads `aliases:` from `Vault_Index` so searching `"General Manager"` automatically matches `"GM"`.
- **Local AI Meaning Search**: Runs `Xenova/all-MiniLM-L6-v2` directly in your browser with persistent `IndexedDB` vector caching.
- **Smartphone-First UI**: Bottom navigation bar, swipe-up filter sheet, Android/iOS back-gesture (`popstate`) support, swipe-right-to-complete reminders, and touch-friendly Knowledge Graph.
- **Google Drive Auto-Sync**: Incremental background sync via `vault_sync_script.gs` (Google Apps Script Web App bridge).

## Google Drive Auto-Sync Setup

1. Open [script.google.com](https://script.google.com), create a **New project**, and paste `vault_sync_script.gs` into `Code.gs`.
2. Set `SYNC_TOKEN` to a secret passphrase.
3. Click **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Open the app, tap **Sync**, and enter the Web App URL + `SYNC_TOKEN`.
