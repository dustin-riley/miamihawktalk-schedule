# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A **Discourse theme component** that renders the "Upcoming Games" block in the
sidebar of miamihawktalk.fans. It reads `/redhawks-schedule.json`, which the
companion plugin (`../discourse-redhawks-schedule/`) serves.

There is no build step, no package manager and no test runner. The deliverable
is the source files themselves.

## Deploy / iteration loop

```bash
git push origin main
```

Then in Discourse: **Admin → Customize → Themes → Components → MiamiHawkTalk
Schedule → Update**, and hard-refresh (Cmd+Shift+R). No rebuild and no downtime
— which is exactly why this is a separate repo from the plugin.

## Translations must go through `themePrefix`

Theme components do **not** use the plugin locale convention. Keys sit directly
under `en:` with no `js:` level, and Discourse stores them as
`theme_translation.<theme_id>.<key>`. They resolve only via `themePrefix`:

```js
import { i18n } from "discourse-i18n";
import { themePrefix } from "virtual:theme";

i18n(themePrefix("title"));        // in JS
```

```hbs
{{i18n (themePrefix "title")}}     {{!-- in a template --}}
```

A bare `i18n("title")` renders the literal text `[en.title]` on screen for every
user. This shipped once and was caught only in final review.

## Rendering

The component renders into the **`before-sidebar-sections`** plugin outlet via
`api.renderInOutlet`, which places the block above the nav sections — first in
the sidebar. Its sibling `after-sidebar-sections` puts it last instead.
`api.addSidebarSection` is not usable here: it is
link-based, one line of text per link, and cannot express the two-line row.

**When there is no data, render nothing** — no error text, no empty container,
no heading. Zero upcoming events is the normal state every June, and a
persistent error box in the sidebar for six weeks is worse than absence.

## Colours come from the parent theme

`common/common.scss` uses CSS custom properties: `var(--primary)`,
`var(--tertiary)`, `var(--primary-medium)`, `var(--primary-low)`. **Never
hardcode a colour.** The parent theme ships both a light and a dark scheme, and
a literal hex breaks one of them.

## The client/server filtering contract

`upcomingOnly()` in `javascripts/discourse/lib/schedule-data.js` re-filters past
events on the client. Its `DATE_ONLY_GRACE_MS` **must match** `DATE_ONLY_GRACE`
in the plugin's parser — currently 30 hours. When they disagreed, untimed games
vanished from the sidebar at 8pm Eastern on the very day they were played.

## Verifying changes

There are no unit tests. Verification is looking at the running site, in **both**
colour schemes, logged in **and** logged out. Only the site can confirm CSS
matches Discourse's live DOM.

Structural checks that do work offline:

```bash
python3 -m json.tool about.json > /dev/null       # manifest
ruby -ryaml -e "YAML.load_file('locales/en.yml')" # locales
node --check javascripts/discourse/lib/schedule-data.js
```

`.gjs` files cannot be checked with `node --check` — their `<template>` syntax
is not JavaScript. Verify those by inspection: every component, helper and
modifier used in a template needs an explicit import, because `.gjs` templates
are strict-mode.

Planned work lives in `../BACKLOG.md`, not here.
