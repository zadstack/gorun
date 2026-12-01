# Changelog

All notable changes to GoRun are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow semantic versioning.

## [Unreleased]

## [0.32.2] - 2026-12-01

### Changed

- The Integrations overview fits all four groups in one row on wide screens and removes duplicate navigation and general settings. Discovered resource tables and advanced setup open on demand.
- Mobile section tabs use a single scrollable row, reveal the active page and keep pin controls reachable.

## [0.32.1] - 2026-12-01

### Changed

- The Integrations overview groups all available destinations into four compact sections, with saved check statuses and direct access to each service.
- On phones, integration rows use full-width touch targets and replace the repeated navigation tabs on the overview.

## [0.32.0] - 2026-12-01

### Upgrade notes

- Upgrade from 0.31.x with `gorun upgrade` or the container image runbook. See [the upgrade notes](docs/UPGRADE.md#032-upgrade-notes).

### Added

- Integrations show the saved status of Cloudflare, storage, mail, and connections. Checks update their results in place and keep unfinished input and open panels.
- The system error inventory includes authenticated browser diagnostics with normalized routes, known asset names, and request IDs.
- Browser layout tests cover 89 admin routes at phone, tablet, and desktop widths and verify that rendered controls can be reached.

### Changed

- Content, Website, and Integrations have separate destinations in the admin sidebar. Website groups design, navigation, search readiness, and analytics.
- Integration panels start open. Related fields share compact rows when there is enough room, with responsive layouts in General, Commerce, and Site Design.

### Fixed

- Kept commerce settings, identity variables, connection tables, and editor controls inside the available viewport and clear of the mobile agents launcher.

## [0.31.0] - 2026-12-01

### Upgrade notes

- Upgrade from 0.30.x with `gorun upgrade` or the container image runbook. Existing settings and saved connections carry forward. See [the upgrade notes](docs/UPGRADE.md#031-upgrade-notes).

### Added

- The Operations center brings stopped jobs, eligible retries and recent application errors together.
- Saved connections have a split view with a detail panel, recent check results and a retest action.

### Changed

- The admin groups content and website tools together, gives Operations its own section and anchors Settings at the bottom of the sidebar.
- Membership management now uses the shared admin shell, and settings and workspace pages share compact controls, tabs and panels.

### Fixed

- Commerce and SaaS tables keep long values within the page and give keyboard users access to horizontally scrolling tables.
- In-place actions preserve contextual navigation and the Operations footer.
- The commerce setup checklist reports credential readiness and sources for the selected Stripe mode.

## [0.30.0] - 2026-12-01

### Upgrade notes

- Upgrade from 0.29.x with `gorun upgrade` or the container image runbook. This release requires no database migrations or new environment variables. See [the upgrade notes](docs/UPGRADE.md#030-upgrade-notes).

### Added

- The dashboard surfaces failed connection tests, stopped jobs, and automatic backup issues with links to the relevant actions.
- Connection forms support Save and test. Results show when the test ran and offer guidance on failures. Saving changes clears the previous result.
- `gorun connection set-secret` and the corresponding MCP tools support updating saved connection credentials without echoing secret values.

### Changed

- The Integrations workspace brings general settings, saved connections, and services into collapsible sections. Connection status indicators also appear beside names on narrow screens.
- Job cards show the last error and offer retry for eligible jobs. Empty content lists link to creating an item or clearing filters.
- The admin uses tighter spacing on desktop and mobile while keeping controls accessible.

### Fixed

- System Health keeps its failed jobs table inside the viewport on mobile, and contextual navigation reveals the current page.

### Dependencies

- Updated libopenapi to 0.44.0 and the SQLite driver to 1.63.0.
- Updated Playwright to 1.65.1 and Node.js types to 26.6.11 for browser tests.

## [0.29.0] - 2026-11-28

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#029-upgrade-notes).

- From 0.28.x, release binaries upgrade with `gorun upgrade`; images follow the image runbook. From 0.27.x, follow the [0.28 upgrade notes](docs/UPGRADE.md#028-upgrade-notes) first.
- No migrations, no new environment variables and no new Go dependencies. New settings keys: `services.last_test.<name>`, and `tracker_hash` inside `metricool.config`.

### Added

- `gorun service run backups` (MCP `run_service`, `POST /api/v1/site/services/{name}/run`, permission `system.backup`) takes a verified backup now and uploads it to the configured destination, honouring `retain` and recording `last_success` as a scheduled run does; it prints the stamp, size, duration, destination, upload status and object keys, and exits non-zero when the upload fails ([docs/SERVICES.md](docs/SERVICES.md#run-a-backup-now), [#274](https://github.com/zadstack/gorun/issues/274)).
- `gorun service test storage` does a real round trip on each bound bucket (check, put under `0000/00/gorun-service-test-`, read back, delete) and names the failing `step` (`auth`, `bucket_missing`, `unreachable`, `write`, `read`, `delete`) on every surface ([docs/SERVICES.md](docs/SERVICES.md#storage), [#275](https://github.com/zadstack/gorun/issues/275)).
- `metricool` is the sixth service: `get` shows `user_id`, `blog_id`, `tracker_hash`, `drafts_ready` and `secret_set` (never the token), `set` takes the token only from `--secret-stdin` or the one-time link and keeps it on a brand change, and `test` checks the token and that the brand is the user's (`step` `credential` or `brand`) ([docs/SERVICES.md](docs/SERVICES.md#metricool), [#276](https://github.com/zadstack/gorun/issues/276)).
- Metricool web tracker: with a `tracker_hash` (Settings → Metricool or `service set metricool tracker_hash=…`) public theme pages carry the tracker in a nonced script, and only those responses allow `https://tracker.metricool.com` in `script-src` and `connect-src`; theme overrides stay untouched ([docs/SERVICES.md](docs/SERVICES.md#web-tracker), [#277](https://github.com/zadstack/gorun/issues/277)).
- A service status's `last_test` is now recorded: every `test` from any surface stores its result (with `step` when it failed), and a `set` or `off` of the service clears it.

### Changed

- `service set storage purpose=backup` is taken as `purpose=backups`, the admin form's spelling ([#273](https://github.com/zadstack/gorun/issues/273)).

### Documentation

- docs/SERVICES.md documents the storage status fields: `destinations` maps each bound purpose (`media`, `backups`) to its destination id as a string, with the mapping to the admin's `purposes=media,backup` and the `storage.active.*` settings; a test pins the JSON shape of `service get storage` ([#273](https://github.com/zadstack/gorun/issues/273)).

## [0.28.2] - 2026-11-26

### Upgrade notes

- No migrations, no new environment variables and no new dependencies. Upgrade from 0.28.x with `gorun upgrade` (release binaries) or the image runbook; from 0.27.x follow the [0.28 upgrade notes](docs/UPGRADE.md#028-upgrade-notes).

### Fixed

- An SMTP relay without login (a `host`, no `username`) counts as `configured` without a password, so `set_service` and `PATCH /api/v1/site/services/mail` no longer hand out a one-time secret link for a setup that already sends ([docs/SERVICES.md](docs/SERVICES.md#mail)).

## [0.28.1] - 2026-11-26

### Upgrade notes

- No migrations, no new environment variables and no new dependencies. Upgrade from 0.28.0 with `gorun upgrade` (release binaries) or the image runbook; from 0.27.x follow the [0.28 upgrade notes](docs/UPGRADE.md#028-upgrade-notes).

### Fixed

- `set_service` and `PATCH /api/v1/site/services/{name}` refuse any key that is not one of the service's fields (`services.error.unknown_field`) before the MCP call is parked, so a secret under another name (`secret_key`, `resend_api_key`) is never stored in `mcp_approvals` or shown in the approval preview ([docs/SERVICES.md](docs/SERVICES.md#from-an-agent-or-a-script)).
- An approved `set_service` stores its result with the one-time link redacted, so the raw token no longer rests in `mcp_approvals` or comes back from `check_approval`; only the live answer carries it ([docs/MCP.md](docs/MCP.md#one-time-secret-link)).
- Storage can be connected over MCP and REST: a set that needs the keys to be saved answers `needs_secret` with the values held with the link (`pending: true`) and applied together with the keys, and a link is bound to the provider it was made for ([docs/SERVICES.md](docs/SERVICES.md#from-an-agent-or-a-script)).

## [0.28.0] - 2026-11-26

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#028-upgrade-notes).

- From 0.27.x, release binaries upgrade with `gorun upgrade`; images follow the image runbook. From 0.26.x, follow the [0.27 upgrade notes](docs/UPGRADE.md#027-upgrade-notes) first.
- No migrations, no new environment variables and no new Go dependencies. Two new core modules boot on their own: `chat` and `services`.

### Added

- `gorun service list | get | set | test | off` reaches the site's five services (mail, storage, chat, analytics, backups) in one shape: `list` and `get` print JSON statuses without any secret (`secret_set` only), `set <name> key=value…` changes only the fields given and keeps the stored secret, which comes only from the first line of stdin (`--secret-stdin`); a wrong value exits non-zero naming the fields. Changes are audited as `service.update` with `via: cli`. `gorun mail set` is now its alias for mail ([docs/SERVICES.md](docs/SERVICES.md)).
- The MCP toolset `services` (`list_services`, `get_service`, `set_service`, `test_service`) and `GET|PATCH|DELETE /api/v1/site/services/{name}`, `GET /api/v1/site/services` and `POST /api/v1/site/services/{name}/test` reach the same five services as `gorun service`; neither takes a secret: a set that leaves a service waiting for its secret answers `needs_secret` with the one-time admin link and the CLI line. `set_service` needs human approval. `gorun info` adds `services` beside its unchanged `mail` block ([docs/SERVICES.md](docs/SERVICES.md#from-an-agent-or-a-script)).
- One-time secret link: `/admin/services/<name>/secret?t=…` lets a signed-in person with `settings.manage` type a service's secret into GoRun itself, once, within 15 minutes, for that one service; only the token's hash is stored and the link is deleted with the save ([docs/MCP.md](docs/MCP.md#one-time-secret-link)).
- Chat widget as a typed service (`chat`: provider `chatwoot`, `base_url`, `website_token`): the new `chat` module prints the Chatwoot loader on theme-rendered pages with the request nonce and widens their CSP for that host only.

## [0.27.0] - 2026-11-26

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#027-upgrade-notes).

- From 0.26.x, release binaries upgrade with `gorun upgrade`; images follow the image runbook. From 0.25.x, follow the [0.26 upgrade notes](docs/UPGRADE.md#026-upgrade-notes) first.
- No migrations, no new environment variables and no new Go dependencies.

### Added

- `gorun mail set` stores Settings → Mail from the shell with the admin's own validation (`admin.MailConfig`). The SMTP password or Resend API key comes from stdin only (`--secret-stdin`), is stored encrypted and is never printed. A manager can now configure a site's mail without its admin session ([docs/MAIL-OPERATIONS.md](docs/MAIL-OPERATIONS.md#configure-mail-from-the-shell)).

## [0.26.0] - 2026-11-26

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#026-upgrade-notes).

- From 0.25.x, release binaries upgrade with `gorun upgrade`; images follow the image runbook. From 0.24.x, follow the [0.25 upgrade notes](docs/UPGRADE.md#025-upgrade-notes) first.
- No migrations, no new environment variables and no new Go dependencies.

### Added

- `gorun info` reports `mail`: the provider, SMTP host and sender from Settings → Mail, whether the mailer counts it as configured, and whether the provider's credential is stored (`secret_set`), never its value. A manager can tell whether a site sends mail without signing in to its admin.

## [0.25.0] - 2026-11-26

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#025-upgrade-notes).

- From 0.24.x, release binaries upgrade with `gorun upgrade` (it refreshes the bundled themes and keeps the previous binary for `gorun rollback`); images follow the image runbook. From 0.23.x, follow the [0.24 upgrade notes](docs/UPGRADE.md#024-upgrade-notes) first.
- No new environment variables and no new Go dependencies.
- `auth/0015_studio_role` seeds the **Studio editor** role (`studio`) with `content.view`, `content.edit_text` and `content.publish_text`; the builder module declares the two permissions. Nothing changes for existing roles, and rolling back leaves the role unused.

### Added

- **Edit in place** on the admin bar: on a page published from the section builder, staff who may edit it click a text on the live page and type; the change saves to the same private draft the editor uses, with the editor's tokens, revisions and validation, and **Publish** is the editor's publish. A draft that already holds unpublished layout work is refused on the page and the bar links the editor instead. Served by `GET /admin/builder/{id}/draft.json` and `web/site/inline-edit.js`, linked only into those pages ([docs/THEMES.md](docs/THEMES.md#editing-in-place)).
- The **Studio editor** role and the `content.edit_text` / `content.publish_text` permissions: a client or content editor changes the texts and images of built pages where they stand and publishes those changes, and nothing else. The builder enforces it on the server: a save that does more is refused with `builder.text_only`, and a publish is accepted only when the draft differs from the published layout in texts and images alone. `auth.WithGrant` lends a context permissions for one operation a module has authorized under its own rule, keeping the person as the audit actor.
- A **Variables** panel on Appearance → Identity: the identity tokens as the light and the dark scheme render them, the role names aliased to each (`--background`, `--primary`, …) and the WCAG level of text, muted text and links on the background and of text on accent fills, in both schemes at once, recomputed as the colours are typed ([docs/THEMES.md](docs/THEMES.md#the-variables-panel)).
- One **section schema** (`internal/builder/schema.go`) says what each section kind accepts under each library; the validator reads it, the section editor builds every section's form from it, and `GET /v1/builder/schema` and the `get_section_schema` tool return it with enums and limits. A new kind is one row plus its template.
- **Layout diffs and a plan step**: `plan_page_layout` and `POST /v1/builder/{id}/plan` dry-run a draft save (validity, what would change section by section, whether it could be published, the save token). MCP tools gain an optional `Preview`; a pending approval of `publish_page_layout` or `restore_page_layout_revision` shows on `/admin/agents/approvals` what the call would change right now, with a warning when the parked token is stale. The editor's layout history lists the changes each revision recorded ([docs/MCP.md](docs/MCP.md#structured-page-builder-tools)).
- `gorun export --dest DIR` writes the site to a folder to keep in Git: `site.json`, the live identity, every content item next to its body, the builder layouts (published, and the draft when it differs), media records and local files, and every public page as rendered ([docs/BACKUPS.md](docs/BACKUPS.md#site-export)).

## [0.24.1] - 2026-11-26

### Upgrade notes

- No migrations, no new environment variables and no new dependencies. Upgrade from 0.24.0 with `gorun upgrade` (release binaries) or the image runbook; from 0.23.x follow the [0.24 upgrade notes](docs/UPGRADE.md#024-upgrade-notes).

### Fixed

- `gorun upgrade` refused every release archive with `invalid theme member ".../themes/_base/"`: archives carried `themes/_base` (the source of the tokens `default/assets` serves) and the Go files that embed the default theme, which are not themes. Release archives now contain only theme folders (those with a `theme.json`), so the `gorun upgrade` shipped in 0.24.0 accepts 0.24.1 and later, and the command itself now skips non-theme entries under `themes/` (unsafe paths are still refused). The upgrade tests build archives with the real release layout.

## [0.24.0] - 2026-11-26

### Upgrade notes

Details: [docs/UPGRADE.md](docs/UPGRADE.md#024-upgrade-notes).

- No migrations, no new environment variables and no new Go dependencies (version bumps only: `golang.org/x/*`, `modernc.org/sqlite` v1.62.0, `pb33f/libopenapi` v0.43.2, `maxminddb-golang` v2.9.1). Rolling back to 0.23.x on the same data is possible.
- **Custom themes that restyle the shared store pages.** The shared `shop`, `product`, `cart`, `checkout`, `account` and `form-result` templates (and the order-status fragment) now use the Basecoat classes `.btn`, `.alert`, `.table`, `.field`, `.card`, `.badge` and `.empty` inside `.gp-core`, so they no longer emit `zad-button`, `zad-button-outline`, `zad-error`, `zad-notice`, `zad-cart-table` or `zad-table-scroll`. A theme or custom CSS that targeted those classes should target the new ones under its own scope (`html[data-theme="x"] .gp-core .btn`). The five catalog themes need nothing.
- **Theme CSS sizes.** The catalog themes now size text with the shared type scale (`--fs-*`, fluid from `lg` up) and `--leading-*` line heights from `tokens.css`. Headings change size slightly on phones and wide screens; a theme that copied a catalog stylesheet keeps its own values until it adopts the steps ([docs/THEME-CONTRACT.md](docs/THEME-CONTRACT.md#type-scale)).
- Signed-in staff now see an admin bar on public pages, sent with `Cache-Control: private, no-store`. Each person can hide it for the session; a reverse proxy that caches HTML should already skip responses for signed-in users.
- From this release on, release binaries can upgrade themselves with `gorun upgrade` (see Added). Upgrading **to** 0.24.0 from 0.23.x still follows the manual runbook, because 0.23.x has no `upgrade` command.

### Added

- `gorun upgrade [--to vX.Y.Z] [--dry-run] [--yes] [--binary-only]` and `gorun rollback` for macOS and Linux release binaries. Upgrade resolves the latest stable release (or the pinned one), verifies the archive against the release's SHA-256 list with the same asset names as `install.sh`, runs the new binary's `version`, takes and verifies a backup and prints its stamp, refreshes the bundled themes the site already has in its themes directory (custom themes and admin overrides untouched, `default` installed if missing), then atomically replaces the executable and keeps the previous one with its version, backup stamp and replaced themes. A failure part-way restores every moved theme before the binary is touched. Rollback restores the binary and themes and prints the `backup-restore` command for the recorded stamp; migrations stay applied. Containers and Coolify are sent to the image runbook; `--dry-run` writes nothing ([docs/UPGRADE.md](docs/UPGRADE.md#automatic-upgrade)).
- `gorun doctor` checks the whole installation: themes directory, site key, `gorun.lock` held by another process, free disk space (warns under 1 GiB), age of the last verified backup (warns when missing or older than seven days), trusted-proxy and HSTS settings, alongside the existing data, permissions, port, database, schema, admin, onboarding and theme checks. Configuration problems are reported one by one instead of stopping at the first. `--support` adds version, OS and architecture with nothing secret; `--check-updates` asks the configured release index for a newer build. The `--json` object and the check IDs are unchanged, and doctor still never writes to the database ([docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)).
- **Connect your agent** on AI Agents → API keys: right after a key is created, ready-to-copy configuration for Claude Code, Claude Desktop (stdio) and any streamable-HTTP client, filled with the site URL and the new key; every key in the list offers the same snippets with a placeholder (secrets are never shown again). **Test connection** runs MCP `initialize` and `tools/list` in process as that key and shows the server version, key kind and scopes, toolsets and the tools it can see, or the reason it fails (revoked, expired, wrong secret, scopes that reach no tool) ([docs/MCP.md](docs/MCP.md#client-configuration)).
- MCP prompts (`draft_post`, `translate_item`, `seo_review`, `site_overview`, in Arabic or English, listed only when the key can call every tool they use), completions for types, taxonomies, terms, content slugs, locales, menus and templates, and resource templates `gorun://content/{type}/{slug}`, `gorun://media/{id}` and `gorun://menu/{slug}`. All follow the key's scopes; `resources/list` is now filtered by scope like `tools/list` ([docs/MCP.md](docs/MCP.md)).
- Admin bar on public pages for signed-in staff: dashboard, **Edit this page** when the person may edit it, website settings and their name, first in the page in their own admin language and direction, without JavaScript or theme changes. A hide link turns it off for the session ([docs/THEMES.md](docs/THEMES.md#the-admin-bar)).
- One fluid type scale for every layer: `--fs-xs` … `--fs-display` and `--leading-*` in `themes/_base/tokens.css`, fixed small steps and fluid steps from `lg` up, taller Arabic line heights under `dir="rtl"`. Tailwind's `text-*` utilities in both public builds, Basecoat's components and the admin (a compact instance of the same names) read it ([docs/THEME-CONTRACT.md](docs/THEME-CONTRACT.md#type-scale)).
- The admin is built on [Basecoat](https://basecoatui.com) (shadcn/ui for plain HTML) with a compiled Tailwind v4 stylesheet; the in-browser Tailwind runtime is gone. **Design → Components** (`/admin/design/components`) shows every shared component in each state and the site components, and a visual regression suite compares them and the shared store pages with committed baselines ([docs/ADMIN_COMPONENTS.md](docs/ADMIN_COMPONENTS.md), [docs/E2E.md](docs/E2E.md#visual-baselines--اللقطات-الأساسية)).
- The shared store, cart, checkout, account and form-result pages use Basecoat's components, compiled into `core.css` under `.gp-core`, so they look consistent under every theme. Themes get shadcn's role names (`--primary`, `--background`, `--border`, …) as aliases of their identity tokens; `theme doctor` reports a theme that overrides a role name directly ([docs/THEME-CONTRACT.md](docs/THEME-CONTRACT.md#role-tokens)).

### Changed

- Clearer first run: a busy port says GoRun may already be running and suggests `--addr :8081`; starting the same site twice says so; a restart prints the exact `gorun user password` command for a lost first password. After a wrong or locked sign-in the page explains how to recover.
- Publishing from the editor with an empty title is refused with a field error (drafts may stay untitled); published items get **View on site**. Media upload lists the accepted types and suggests JPEG for iPhone HEIC photos. The sidebar's **Settings** opens General settings, and menu locations show translated names. The audit behind these changes is in [docs/reports/ease-of-use-audit.md](docs/reports/ease-of-use-audit.md).

### Fixed

- Basecoat's `details summary { display: inline-flex }` shrank the page tree's disclosure rows so a click landed on the title link; summaries outside Basecoat accordions are list items again.
- The shared checkout's honeypot field pushed Arabic pages to over 11 000 px wide; it is hidden with `clip-path` instead of a negative offset.

## [0.23.0] - 2026-11-12

### Upgrade notes

- Two forward-only migrations run on first start. `admin/0013_notification_delivery` adds the tables `notification_prefs`, `notification_deliveries` and `notification_telegram_codes`. Nothing is sent until a user turns a channel on. No new environment variables.
- Rolling back to 0.22.x leaves the new tables unused; email and Telegram delivery stop.
- Telegram needs `GORUN_BASE_URL` on `https://` and the webhook registered once from **Integrations → Notification delivery**; the bot token and webhook secret are encrypted with `GORUN_SECRET_KEY`.
- `auth/0014_passkeys` adds the tables `webauthn_users`, `user_passkeys` and `webauthn_challenges`; existing users and sessions are unchanged. Rolling back to 0.22.x is possible (it ignores the tables), but **while it runs, users whose only second factor is a passkey sign in with the password alone**; after rolling forward again, sign out the sessions created in that window.
- New Go dependencies (pinned in `go.mod`, `govulncheck` clean): `github.com/go-webauthn/webauthn` v0.18.2 (BSD-3-Clause) with `github.com/go-webauthn/x` v0.3.1, `github.com/fxamacker/cbor/v2` v2.9.4, `github.com/x448/float16` v0.8.4, `github.com/golang-jwt/jwt/v5` v5.3.1, `github.com/google/go-tpm` v0.9.8 (Apache-2.0, see `NOTICE`), `github.com/go-viper/mapstructure/v2` v2.5.0, `github.com/tinylib/msgp` v1.6.4 and `github.com/philhofer/fwd` v1.2.0; and `rsc.io/qr` v0.2.0 (BSD-3-Clause, no dependencies) for the QR code.
- Passkeys need `GORUN_BASE_URL` on https (or `http://localhost`); an IP address or plain http on a real host shows passkeys as unavailable. Changing the domain later makes existing passkeys unusable ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#passkeys)). No new environment variables.

### Added

- Notification delivery by email and Telegram ([docs/NOTIFICATIONS.md](docs/NOTIFICATIONS.md)): My account → **Email and Telegram delivery** (`/admin/account/notifications`, also in the bell panel) turns on email right away or as a daily digest at a chosen UTC hour, links Telegram through a one-time code and `t.me` deep link (15 minutes, single use, stored hashed), mutes categories (approvals, review queue, comments, failures, hand-offs) and sends rate-limited test messages. A 5-minute job recomputes each opted-in user's items as that user, so permissions are checked again at send time, and records delivered keys per channel so restarts and parallel instances do not send twice. Messages carry titles, counts and admin links only, in the user's admin language. Emails have a signed one-click unsubscribe link (GET confirms, POST turns email off). Administrators store the bot token encrypted (never rendered) and register the webhook (`/webhooks/telegram/<secret path>` plus Telegram's secret header, compared in constant time); Telegram sends go only to `api.telegram.org` through the SSRF-safe client, retry 429/5xx with backoff, and stop for a user after three 403s. `/metrics` gains `gorun_notification_deliveries_total{channel,outcome}`; linking, unlinking, bot changes and unsubscribes are audited. `kernel.NotificationSource` gains an optional `Category`.
- Passkeys (WebAuthn) as the second sign-in factor: register, name, list (added, last used, synced) and remove passkeys under My account → Two-factor authentication, then use one instead of the code on the second step after the password, magic link or shop form. A passkey satisfies per-role two-factor enforcement; adding one without unused recovery codes left (normally the first) shows ten new codes. The RP ID and origin derive only from `GORUN_BASE_URL` and every request must match it; challenges are random, stored only hashed, bound to the session or pending sign-in, single use and valid for five minutes; a signature counter that does not grow refuses the sign-in; attempts share the code rate limit; adding needs a recent password confirmation and removing asks for the password. Administrator **Reset two-factor** and `gorun user two-factor-reset` remove passkeys too. Audited as `user.passkey_added`, `user.passkey_removed`, `user.passkey_used` and `user.passkey_failed`. Passwordless sign-in is not part of this release ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#passkeys), [docs/specs/passkeys.md](docs/specs/passkeys.md)).
- The two-factor enrolment page shows a QR code of the `otpauth://` setup link, drawn on the server as inline SVG (no script, image request or `data:` URI), next to the setup key and link ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#two-factor-authentication-totp)).

### Fixed

- The content studio panel, studio settings, starter wizard, theme and pattern lists, template editor, AI settings link and content list no longer choose their wording inline by interface language: 99 strings (60 in templates, 39 in the studio settings, connection setup, starter and SEO preview scripts) moved to the module catalogs in English and Arabic, with unchanged wording. A test (`web/i18n_guard_test.go`) now fails on new `eq locale "ar"` text pickers in admin and module templates or `lang === 'ar'` pickers in admin scripts.
- The site-forms browser spec no longer sleeps 61 seconds when the forms rate limit answers 429: the e2e server trusts loopback as a proxy (`GORUN_TRUSTED_PROXIES`) and each visitor context sends its own `X-Forwarded-For` client IP. A new test still asserts the 429 on the sixth POST from one IP. The spec dropped from 72 s to 11 s.

## [0.22.0] - 2026-11-12

### Upgrade notes

Details and commands: [docs/UPGRADE.md](docs/UPGRADE.md#022-upgrade-notes).

- Six forward-only migrations run on first start: `admin/0012_notifications_read`, `auth/0012_two_factor`, `auth/0013_session_last_seen`, `content/0010_autosaves` and `content/0011_preview_links` add tables and a column; `content/0012_autosaves_user_fk` rebuilds `content_autosaves` (same name, columns and index, one transaction) so `user_id` references `users` with `ON DELETE CASCADE`, dropping autosaves of users deleted earlier. No new environment variables and no new Go dependencies.
- Rolling back to 0.21.x on the current data is possible: 0.21 warns about the unknown migrations and ignores the new tables. **While 0.21 runs, two-factor sign-in is not enforced** (password only). After rolling forward again, sign out all sessions created in that window.
- The in-app updater cannot roll back automatically once these migrations ran: a failed health check ends `rollback_failed` and keeps the current data ([Rollback semantics](docs/UPGRADE.md#rollback-semantics)).
- Renamed MCP tools keep their old names as hidden aliases; clients that adopt the new names break if you roll back to 0.21.x. `preview_migration` is no longer annotated read-only.
- `DELETE /api/v1/keys/{id}` now answers `403 not_key_owner` to a caller who is neither the key's owner nor an administrator.
- Content bulk requests with an unknown `action` are refused; previously the selection was trashed.
- Two-factor enforcement is off by default; API keys and MCP are never asked for a code. Recovery when nobody can sign in: `gorun user two-factor-reset` ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#lockout-recovery)).

### Added

- Content export: the content list's **Export** menu, `GET /api/v1/content/export` (scope `content.view`) and `gorun content export` stream items as one JSON document (body, fields, SEO, terms by slug, translation group, author, dates, media ids with absolute URLs) or CSV (chosen core and `fields.<key>` columns, UTF-8 BOM, formula-safe cells), filtered by type, status, language, author, search and a created/updated/published date range. Exports hold exactly what the caller may read in the content list, show author emails only on the caller's own items or to `users.manage`, read 100 items at a time and write as they go, stop HTTP downloads at 10 000 items with a `next_after` cursor, and are audited as `content.export` without contents ([docs/CONTENT_STUDIO.md](docs/CONTENT_STUDIO.md#export)).
- Term translations: categories, tags and custom taxonomy terms have a `locale` and a `translation_group`. The term editor adds, links and unlinks translations; term archives redirect to the page language's translation, list the items of the whole group, announce `hreflang` alternates and appear in the sitemap and menus under their own language prefix; theme `url`, `terms` and `termsOf` follow the page language. REST terms gain `locale`/`translation_group` filters, `translation_of` on create and `/v1/taxonomies/{tax}/terms/{id}/translations` (list, create, link, unlink); MCP `list_terms` and `create_term` take optional `locale`, `translation_group` and `translation_of`. Existing terms get the site language; nothing changes for monolingual sites ([docs/CONTENT_STUDIO.md](docs/CONTENT_STUDIO.md#term-translations)).
- `gorun user two-factor-reset --email <email>` removes a user's second factor, recovery codes and pending sign-ins from the server's shell, also for the only administrator, prints what it did and records `user.2fa_reset` with `{"via":"cli"}` ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#lockout-recovery)).
- Two-factor authentication (TOTP, RFC 6238) for the admin sign-in: enrolment from My account with a setup key and `otpauth://` link, ten single-use recovery codes (stored hashed), a five-minute single-use second sign-in step after the password or magic link with rate limiting and replay protection, disabling with password and code, administrator reset (audited) and per-role enforcement on Login security. Secrets are encrypted with `GORUN_SECRET_KEY`. API keys and MCP are not affected ([docs/LOGIN-SECURITY.md](docs/LOGIN-SECURITY.md#two-factor-authentication-totp)).
- My account (`/admin/account`, from the name in the top bar): name, dashboard language, email change with the current password, password change that signs out other devices, two-factor status, signed-in devices with last activity and per-device or all-other sign-out, and a link to API keys ([docs/ADMIN_WORKSPACE.md](docs/ADMIN_WORKSPACE.md#my-account)).
- Notifications centre: a bell with the unread count and a panel, plus `/admin/notifications`, listing agent approvals you can decide, content submitted for review, comments awaiting moderation, agent channel hand-offs to you and failed jobs, backups and updates, filtered by permission and derived from existing data; read marks are per user ([docs/ADMIN_WORKSPACE.md](docs/ADMIN_WORKSPACE.md#notifications)).
- Command palette on every admin page (Ctrl/⌘ K, or the topbar **Commands** button): admin pages and quick actions the user may use (`GET /admin/x/palette`) plus live content and user results from the global search, matched in Arabic and English with Arabic spelling variants folded (hamza, tashkeel, ya, ta marbuta). Recent choices are kept in the browser. On canvas pages Ctrl/⌘ K stays with canvas search ([docs/ADMIN_WORKSPACE.md](docs/ADMIN_WORKSPACE.md#command-palette-and-keyboard-shortcuts)).
- Keyboard shortcut map: `?` lists the shortcuts, `/` focuses search, `g h`/`g c`/`g m`/`g s`/`g a` go to home, content, media, settings and approvals when the user's navigation offers them, Ctrl/⌘ S saves the content editor. Plain keys never fire in a field, during IME composition or under a dialog.
- Bulk publish, move back to draft, schedule, change author and add/remove a term on the content list. Each item goes through the editor's own service path (ownership, publish permission, validation, revisions, audit) and the list shows a summary such as "2 published · 1 skipped" with the skipped titles and reasons; publish and unpublish ask first ([docs/CONTENT_STUDIO.md](docs/CONTENT_STUDIO.md#bulk-actions)).
- Shareable preview links: the editor creates links to the saved version of a draft, scheduled or private item that work without an account (1 hour, 24 hours or 7 days), lists and revokes them. Tokens are 32 random bytes and only their SHA-256 is stored; `/preview/{token}` renders through the theme with a *Preview* ribbon, `noindex`, `no-store` and `no-referrer`, and unknown, expired or revoked tokens get the same 404. Create and revoke are audited; REST operations `GET`/`POST /api/v1/content/{id}/preview-links` and `DELETE …/preview-links/{link}` ([docs/EDITING_SAFETY.md](docs/EDITING_SAFETY.md#shareable-preview-links)).
- Revision compare: each revision in the editor links to a compare view against the current version or the previous revision, listing changed fields (title, slug, status, excerpt, SEO, custom fields, terms) and a line/word body diff in `<del>`/`<ins>` with text labels ([docs/EDITING_SAFETY.md](docs/EDITING_SAFETY.md#revision-compare)).
- Content editor autosave: text, SEO and custom fields are saved in the background (3 s after typing stops, at most every 30 s, on leaving a field) into a per-user `content_autosaves` record, never into the item, so live content and revision history stay untouched. Autosave checks the editor's edit token and answers 409 without storing when someone saved a newer version. A restore banner offers earlier autosaved changes, the status line shows *Saving… / Autosaved 12:04 / Not saved — Retry*, and the browser warns before leaving unsaved changes ([docs/EDITING_SAFETY.md](docs/EDITING_SAFETY.md#autosave)).
- WebMCP in the admin: on browsers that provide `document.modelContext`, admin pages register `search_admin`, `list_admin_pages`, `get_current_page`, `open_admin_page` and `create_content_draft` for an in-browser agent. Tools run as the signed-in user with the screens' permission checks and CSRF protection; the only write is a draft ([docs/WEBMCP.md](docs/WEBMCP.md)).
- Shared admin component foundation (docs/ADMIN_COMPONENTS.md): type, radius and spacing tokens plus `.btn`, `.field`, `.data-table`, `.badge`, `.empty-state`, `.kv`, `.card` and a `partials/page-header` template with title, subtitle, back link, muted ID disclosure and actions.
- One date/time output: the `datetime` template function and the `gpDateTime` script helper render `<time dir="ltr">` with the short UTC value and the full value in the tooltip.
- MCP tool annotations on every tool: `title`, `readOnlyHint`, `destructiveHint`, `idempotentHint` and
  `openWorldHint`, so clients can label tools and ask for confirmation only where it matters
  ([docs/MCP.md](docs/MCP.md#tool-annotations)).
- MCP toolsets and read-only mode: narrow `tools/list` with `?toolsets=content,media` or
  `X-MCP-Toolsets`, and hide every write with `?readonly=1` or `X-MCP-Readonly: 1`; `gorun mcp` takes
  `--toolsets` and `--readonly`. Hidden tools are refused with `forbidden`. Without parameters the list is
  unchanged ([docs/MCP.md](docs/MCP.md#toolsets-and-read-only-mode)).
- `gorun://guide` MCP resource: the routing guide (bootstrap, drafts first, approvals, paging, error codes,
  toolsets), also sent as the server instructions.
- One documented MCP error-code list, including `fetch_failed`, `channel_closed`, `member_not_allowed` and
  `interrupted` ([docs/MCP.md](docs/MCP.md#error-codes)).

### Changed

- A content language used by a taxonomy term can no longer be removed from `site.content_locales` (as for content and menus). A menu item that names a term links it under the term's own language prefix. Form-submission and analytics CSV exports share the formula-escaping helper `httpx.CSVCell` (same rule). OpenAPI marks download operations through `APIContract.ResponseContentTypes`.
- `POST /admin/content/{type}/bulk` now needs `content.view` at the route; trash and delete still require `content.delete` for the whole request and every other action checks permissions per item. An unknown `action` is refused with an error message instead of being treated as trash. The bulk form may send `return` (the list query) to come back to the same filters.
- Admin shell: each destination now has one visible owner. The right rail holds only the agents launcher and agent shortcuts; Themes, Template overrides, Backups, System health and Settings are reached through their sidebar section tabs. The topbar keeps only **View site** (an icon on phones) beside search and the command palette; Media and Analytics live in their Content and Website tabs. The sidebar's "Open directly" list and the phone "More tools" menu are gone. The dashboard's administration directory, Quick access pins and the command palette (Ctrl/⌘ K) still reach every page ([docs/ADMIN_WORKSPACE.md](docs/ADMIN_WORKSPACE.md#sections-and-contextual-tabs)).
- Section categories (for example Settings → General, Team & roles, Integrations, System) are a compact segmented control above the page tabs instead of a second row of filled pills; they remain plain links that work without JavaScript.
- Row actions: API key rows and saved connections put their actions in one accessible menu button (arrow keys, Home/End, Esc returns focus; inline buttons without JavaScript). Key rotation offers its grace period as three menu choices that post the same `grace` field.
- Destructive actions on detail pages (user, role, form, extension, product, billing server) sit in one "Danger zone" section at the bottom of the page ([docs/ADMIN_COMPONENTS.md](docs/ADMIN_COMPONENTS.md)).
- Admin page tabs are a flat underlined bar instead of a row of bordered boxes. The pin-to-Quick-access button appears on hover or keyboard focus on desktop and stays visible on touch and narrow screens; on phones the tabs scroll sideways instead of stacking.
- Agent channels use the components: members are picked from the owner's agent keys by name (no free-text member ID), raw IDs move into a small ID disclosure, and messages show author initials, time and a hand-off chip with a petrol send button.
- API keys have one primary "New API key" action in the page header and compact Rotate/Revoke row actions.
- Agent approvals show arguments as a key/value list with the raw JSON in a disclosure; key and requester names are isolated so Arabic layouts no longer scramble them.
- Private reports show "Report · date" in the list and the report category on the detail page instead of IDs.
- The forms inbox shows formatted times, status badges, an entry count and a compact filter bar; form submissions and form entry pages use the same date format.
- Canvas recovery and the agents drawer show timestamps through the shared helper instead of `toLocaleString()`.
- MCP tools use one `verb_noun` naming: `list_canvas_pending_runs`, `get_canvas_context`,
  `get_canvas_source`, `request_canvas_run`, `append_canvas_result`, `list_channels`,
  `read_channel_messages`, `post_channel_message` and `preview_migration`. The old names
  (`canvases.*`, `channels_*`, `run_migration_preview`) still work as deprecated aliases but are no longer
  listed ([mapping](docs/MCP.md#deprecated-tool-names)).
- MCP input schemas keep nested `required` properties and publish real `enum`s (content and comment
  statuses, filter operators, order direction, field types) and the page builder's `enum`/`doc` tags.
  `list_content` `status` accepts a comma-separated list, described by a `pattern`.
- Canvas MCP tools publish one input schema and description each, and their refusals now return
  `forbidden` / `validation_failed` instead of `internal`. Existing arguments keep working.
- MCP server instructions are a short routing guide instead of one sentence.
- `preview_migration` describes what it does: it records its preview plan (no content changes) and reads
  the WordPress source, so it is annotated as a non-read-only, open-world tool.
- The content list no longer loads the people and terms for **Change author…** and the term actions with every page view: the bulk bar fetches them when the action is chosen (`GET /admin/x/content/{type}/choices`, searchable), and without JavaScript **Apply** opens a short step that asks for the author or term. Measured locally on a list with 150 team members and 600 terms: HTML 85 KB → 56 KB, about 25% more requests per second, p95 17 → 14 ms ([docs/CONTENT_STUDIO.md](docs/CONTENT_STUDIO.md#bulk-actions)).
- New daily cron `content.cleanup`: deletes preview links that expired or were revoked more than 30 days ago, autosaves untouched for 30 days and autosaves older than 7 days whose item was saved since, and logs the counts.

### Fixed

- **Change author…** on the content list and the editor's author select offered at most the first 100 accounts by name and removed customers afterwards, so on a shop with many customers team members were missing or the action did not appear at all. Eligible authors (active, not customers, role may create content) are now filtered in the database (`auth.ListQuery.Permission`), and the editor keeps the item's current author.
- Deleting a user now also deletes their unsaved editor autosaves; `content_autosaves.user_id` had no foreign key, so a deleted user's draft text stayed in the database.
- Two-factor sign-in after a `GORUN_SECRET_KEY` change: a stored secret that no longer decrypts made the code step answer 500. App codes are now refused like a wrong code, the operator gets one log line per user naming the likely cause (no secret material), and recovery codes keep working.
- Staff with two-factor who sign in on the shop account form or the launch login return to that form's destination after the code instead of the admin dashboard. The return path is kept with the pending sign-in and must be a same-site relative path, so it cannot become an open redirect.
- MCP `preview_migration` and `get_migration_status` with an unknown migration ID answer `not_found` instead of `internal`, and an unclassified tool error is logged once instead of twice.
- Docs: API.md lists `403 two_factor_enrolment_required`.
- API key revoke checks ownership like rotate: `DELETE /api/v1/keys/{id}` and the console's Revoke button accept only the key's owner or an administrator; another user holding `api_keys.manage` gets `403 not_key_owner` (console: an error notice) and the key stays active.
- Work-agent runs execute once per run: the transition to `running` only claims a `queued` run, so a job the queue redelivers after a stale heartbeat no longer calls the AI provider or GitHub a second time. A run found already running fails closed as `worker_interrupted`; a shutdown during the provider call hands the run back to `queued` for the requeued job.
- Agent channel messages re-check the open status inside the insert transaction, so a channel closed while a post is in flight refuses it (`channel_closed`).
- The hourly trash purge logs an item that fails to delete and continues with the rest, like scheduled publishing, instead of abandoning the whole tick.
- Saving a hierarchical item re-checks its parent chain inside the write transaction, so two concurrent saves (A under B, B under A) can no longer both commit a cycle.
- Sidebar, quick-access and dashboard pin icons no longer disappear after a pin change or a focus-triggered refresh: icons are rendered again after the fetched fragments are swapped in (also for the integrations page's live refresh).
- The integrations page asks once, in the accessible confirmation dialog, before clearing the Cloudflare cache or probing storage; the extra native `confirm()` prompt is gone.
- The confirmation dialog keeps Tab and Shift+Tab between its buttons and returns focus to the control that opened it when it closes.
- The admin sidebar no longer announces itself as "Dashboard" to screen readers; the primary navigation is labelled "Main navigation" (`core.nav.main`).
- Display strings that templates chose with `{{if eq locale "ar"}}` (media library filters and details dialog, readiness, SEO preview, template file filters, content review, comments help, taxonomy, Metricool, page builder) and the content studio script's built-in English/Arabic pairs now come from the module catalogs; studio result times use the shared `<time>` output instead of `toLocaleString()`.
- Admin tables and detail pages that printed bare `{{date}}` text (content, commerce, users, extensions, webhooks, system health and updates, media, builder history) use `{{datetime}}`, so every timestamp carries the full UTC value in its tooltip.
- Docs: API.md, MODULES.md and ARCHITECTURE.md list all eleven optional modules that switch through `kernel.AddonEnabled` (analytics, commerce, saas, membership, launch, workagents, identityai, identitylogo, wpmigrate, mcp, ext); MCP.md lists `site.logo_dark`, `site.logo_light` and `site.icon` among the `update_settings` keys and adds `comments.moderate` to the scope table.
- CI: `govulncheck` is pinned (v1.9.0) like staticcheck, and the required `test` check now also fails when the browser suite fails.
- Browser tests: the analytics and canvas polling specs wait on observable state (beacon order, network idle, a virtual clock with a request barrier) instead of fixed sleeps of up to 9 s.

## [0.21.0] - 2026-11-11

### Added

- Compact orchestrator contact card at the top of the admin sidebar: avatar with live running/idle dot, pending-approval badge and until-truncated last-activity line, with up to two count-only stat pills and an htmx-loaded `GET /admin/workagents/orchestrator-card` partial that is permission-gated, `no-store` cached and owner-scoped to counters only.
- **Agent channels** (AI, `/admin/workagents/channels`): owner-scoped shared threads where several AI agents and the account's humans post messages and explicit advisory hand-offs inside GoRun's governance. Creating and posting need the new `workagents.channels` permission; members are the owner plus up to 11 of its own agent keys (12 per channel, 20 open channels per owner). Agent keys run three new MCP tools (`channels_list`, `channels_read`, `channels_post_message`) that stay on `/mcp` only, and `/api/v1/workagents/channels` exposes the same rules to humans with 201/422/429 semantics. Hand-offs are advisory only — they point another member at a message and execute nothing, publish nothing and touch no other content. Every create, message and close is audit-logged (`workagent.channel.created`, `workagent.channel.message`, `workagent.channel.closed`) without copying message bodies. Closed channels keep read access and deny writes (`channel_closed`). See docs/AGENT-CHANNELS.md.

### Changed

- Compact the admin dashboard into a distributed workspace, assign standalone shortcuts a single owner across navigation and personal pins, and move utility links into a mobile tools menu. Share neutral surfaces and petrol actions across administration while preserving semantic status colors and public site identities.
- Security support covers only the current stable minor release line, currently 0.22.x; older releases are unsupported.
- Pinning or unpinning a tool refreshes the sidebar sections, shortcut slots, tool directory and page tabs from the same `GET /admin/dashboard/pins?navigation=1` response instead of re-fetching the whole page. Navigation, pins and shortcut ownership are computed once per request and shared by the page and every dashboard widget.
- README screenshots are refreshed for 0.21 and include the compact dashboard and agent channels in English and Arabic.

### Fixed

- Preserve keyboard focus when pinned shortcuts refresh, keep the mobile tools menu within the viewport in Arabic and English, wrap settings tabs on narrow screens, and correct the identity tool’s connections link.
- Keep the quick access list stable while its projection is unchanged, so a refresh no longer drops the keyboard focus inside it.
- Fit the canvas lane view into the available workspace: the gutter between the four columns shrinks to the remaining space instead of letting the lanes scroll sideways.
- A production container that cannot start on a missing public base URL now names the deployment fix: the startup error points at the public https URL (a container platform fills it from the service domain) and states that `GORUN_TRIAL=1` is a disposable dev-mode site rather than a production setup. `gorun doctor` reports the same problem as its own `public_base_url` check with the next step, and still never prints the configured value.
- API-key rotation validates the current key while holding the transaction write lock, keeping retirement and replacement atomic with concurrent revocation or immediate rotation.
- MCP authorization looks up API keys directly by ID rather than decoding every stored key. An unrelated key with malformed scope data no longer blocks a valid approval.
- Agent channel timestamps render as left-to-right `<time>` elements in the shared minute format, so dates no longer reorder inside the Arabic thread and channel list.
- Setup checklist items that are missing or failing keep their link even when navigation already reaches the same page.
- API-key rate limiters lazily discard fully refilled idle buckets, reclaiming memory without resetting active budgets. API and MCP documentation now distinguishes process-local key limits from persistent login lockouts.

## [0.20.0] - 2026-11-09

### Added

- Add owner-scoped Arabic-aware canvas search with keyboard navigation and direct card links, browser-local recovery with safe personal copies, and version-checked canvas Undo/Redo. Recovery never replays runs or publishing actions; saved result identity remains immutable.
- Configurable public content languages in Settings → General and the settings API (`site.content_locales`), independently of Arabic/English admin catalogs. BCP-47 language, script and region tags retain canonical routes, translation groups and menu language selection. Changes apply without restart; transactional guards reject disabled language writes, removal of used languages and conflicting route prefixes. Recovery CLI and MCP default-language changes use the same guards. Legacy sites keep their content-language defaulting policy until an explicit list is saved.

### Changed

- SQLite `db.InTx` lock acquisition retries typed busy errors up to three attempts with cancellable jittered backoff. Transaction callbacks and commits are never replayed. The existing five-second per-attempt busy timeout is unchanged; acquisition may now take about 15 seconds under sustained contention. Prometheus counters expose busy errors, retries and exhausted acquisitions. Content slug normalization runs before taking the write lock.

- System updates discover official releases by default and select native or container artifacts. An empty source opts out; custom sources remain supported. The page explains manual and Coolify activation, Compose forwards update settings, and incomplete Coolify configuration blocks requests.
- Sitemaps reuse in-memory XML snapshots, regenerate in the background, and split into an index and `/sitemaps/{number}.xml` parts above 50,000 URLs or 50 MiB. Transactional domain-write invalidation and host-exclusion-aware cache keys prevent reuse after content visibility changes. Sitemap responses support ETags and conditional GET/HEAD. Permalink generation shares settings and ancestor lookups, content listings batch taxonomy assignments, and native sitemap enumeration uses indexed keyset scans.

- The admin uses warm neutral surfaces and petrol actions, Classic uses cream paper and charcoal, and Serif uses white paper with deep-blue links. Saved site identities keep precedence.
- Agent role templates, the canvas list and the agents drawer use the canvas card design: a kind avatar, a tinted heading and a written badge. The orchestrator role now comes first, and canvases in the list show a readable save time and their last run state.

### Fixed

- Extension HTTP responses from an earlier activation no longer change a reactivated extension's delivery log, failure counters or error status.
- Canvas template choices are a grid of cards again instead of seven narrow columns.
- Agents rail shortcuts use the initials of the first two words, so a card titled "03 · Prepare the draft" shows PT instead of 03.

## [0.19.0] - 2026-11-03

### Added

- Canvas run context inlines each source under a `## [ref:…]` header and shortens long sources to fit 64,000 characters with a marker giving the exact characters left out, instead of failing the run or silently cutting items over 12,000 bytes to 3,000 characters. The review dialog says how many sources were shortened, and external agents fetch the full text with the new `canvases.source` MCP tool. Upgrade note: runs prepared before the upgrade (`queued` or `waiting_agent`) were reviewed against the old context format, so their review-hash recheck fails closed: queued runs fail at dispatch, waiting runs are refused by `canvases.context` and the watchdog stops them after 24 hours. Review and run them again.
- **Analytics** (Site, `/admin/analytics`): built-in, cookieless visitor statistics. A script under 1 KB records page views; visitors are a daily salted hash with no IP address or user agent stored, Do Not Track and Global Privacy Control are respected and signed-in staff views are not counted; only theme-rendered pages get the script, and `/auth/` (sign-in links), `/admin` and `/_a/` are never tracked. The dashboard shows visitors, views, views per visitor and form submissions against the previous period, a chart, top pages, sources and campaigns, countries and devices, per-form conversion, CSV export, a dashboard widget and `GET /api/v1/analytics/summary` (400-day, 512-byte limits). Settings cover on/off, excluded path prefixes, leaving analytics out of backups and deleting data; the new `analytics.view` permission lets a marketer read it. Country needs the optional `GeoLite2-Country.mmdb` in the data directory. Data lives in `analytics.db`, which backups include as an optional member (skipped with a warning if it cannot be copied); turn the module off with `GORUN_ADDONS='{"analytics":"disabled"}'`. See docs/ANALYTICS.md.
- Any form on the site now stores its submissions. A builder **Form** section (title, slug, fields, button label, thank-you message) creates the form when the page is published, and a plain HTML form posting to `/forms/{slug}` with the CSRF token is captured on its first submission, with unknown fields recorded as discovered.
- **Forms** in the admin inbox group lists each form with a table of its entries: filters by status, dates and text, 50 per page, CSV export, a detail page that marks an entry read, spam or deleted, and field pinning, hiding, renaming and reordering that never rewrite stored entries.
- Builder forms can have one file field. Attachments download from the entry page under the same permission, and plain captured forms never accept files.
- `site.form.submitted` webhooks for these forms carry `form` (the slug) and `fields`. The contact form and its inbox are unchanged.
- The `{{form "slug" csrf .Request.URL.Path}}` theme function renders a published builder form anywhere, and the editor previews a draft form with every control disabled.
- Canvas agent and provider cards list their inputs and the schedule that triggers them. A running agent turns a ring around its avatar and shows a short writing line, a failed node says why under its heading, and the toolbar counts running runs.
- Schedule cards and the scheduled tasks panel show the next run as a clock time with a relative label, such as "Next 14:20 · in 42 minutes".
- The flow and lanes views carry an edge legend, and an edge from an enabled schedule shows a clock mark.
- Native task-entry search, choice and service layouts, with compact rows, image-led and featured/secondary result layouts in the page builder.
- Shared opt-in public navigation, detail/action and feedback components, plus a default `public-detail` page template.
- Search, taxonomy/field filters and pagination in native directories, including independent query state for multiple directories on one page.
- Directory results that open an opted-in detail return to the same search, filters and page, and a filtered directory with no results offers a reset link.
- **Suggest improvement** on every builder section offers validated layout alternatives that keep the section's text, links and media; preview renders in the sandbox, apply changes only the unsaved draft, and a configured AI provider may pick one of the allowed alternatives from layout metadata alone.

### Fixed

- A canvas result whose media is missing shows a red seal and a placeholder, not the green check.
- Decoration on canvas cards at the board's top or start edge is no longer clipped, and footer buttons stay inside rounded card corners.
- The lanes view narrows its cards (down to 240px) so the four columns fit a 1440px screen without sideways scrolling.
- A canvas watchdog closes runs that stopped making progress and records why. Runs left queued for 15 minutes fail as never started. Runs waiting more than 24 hours for an external agent become uncertain. Interrupted runs (running past 5 minutes, already swept) now say so. Stuck runs no longer count against the board's run limit, and the run history explains each stop in Arabic and English. Nothing is retried automatically.

## [0.18.7] - 2026-11-03

### Added

- Canvas nodes in the flow view take a shape for each kind and show their latest run state (queued, running, needs you, done, failed) as a word and a dot. The kind stays written on every card.
- Canvas edges show live run state: an edge into a running node flows, and a failed one is dashed. The editor polls runs only while one is active and the tab is visible.
- A scheduled tasks panel lists this board's schedule nodes, grouped by the card each one triggers, with their next run, status, **Show on board** and **Review and enable**.
- A lanes view arranges the canvas into four columns by kind (inputs, instructions and triggers, execution, results) for display only. It never moves or saves cards.
- Native builder layouts for compact directories and media rows with images at the reading start or end; existing layouts keep their defaults.
- Shared validated published identity tokens for standalone launch, Membership and SaaS pages, with safe defaults when the theme module is unavailable.

### Changed

- Default customer accounts separate password, email-link and optional registration paths, and group services, orders and invoices with actionable empty states. Custom account template overrides retain precedence.
- New/fallback builder and standalone customer identities use a light neutral/blue palette; explicitly saved site colors are preserved.
- Launch forms retain site colors, selected fonts and the published primary media logo; field validation associates errors with inputs and focuses the first invalid field.

## [0.18.6] - 2026-11-02

### Fixed

- Admin copy buttons now work over plain HTTP, such as `http://server-ip:8080`, where browsers do not offer the Clipboard API. The media URL button no longer reports a copy that failed.

## [0.18.5] - 2026-11-01

### Added

- `gorun serve` in production prints a first-run setup token in the logs when `GORUN_SETUP_TOKEN` is unset and no account exists, so `/admin/setup` works without a restart. The token lives in memory and setup closes once the first administrator exists.
- `gorun secret-key` prints the site key, so a `GORUN_TRIAL` site can move to production on the same volume.
- The executable embeds the core layout patterns, and `serve` and `start` install them under `<data>/bundled-patterns` when no `patterns/` directory is present.
- The release workflow runs the documented Docker trial, `compose.server.yml`, `coolify-compose.yml` and the trial-to-production move against the built image before publishing.

### Changed

- Configuration errors for a missing base URL or key now mention `GORUN_TRIAL=1`.
- Update `github.com/pb33f/libopenapi` to 0.41.8.

## [0.18.4] - 2026-11-01

### Added

- Try the Docker image with one command through `GORUN_TRIAL=1`: no base URL or secrets to prepare, a generated `admin` password shown once in the logs, and an admin reachable on the server's address. Trial mode is not for production and refuses a site whose key is missing.
- Paste-ready deployments: `deploy/compose.server.yml` runs the released image on any Docker server, and `deploy/coolify-compose.yml` deploys through Coolify's **Docker Compose Empty** with generated secrets.
- Copy buttons for the commands on the blocked `/admin/setup` page.

### Fixed

- Ship the bundled patterns in the Docker image; it logged `ship-with directory missing` and offered none.
- Installation guide: keep the generated `GORUN_SECRET_KEY` instead of losing it to a one-off shell expansion, and replace outdated image tags.

## [0.18.3] - 2026-10-29

### Fixed

- Stream encrypted backup upload, authenticated readback and recovery with bounded memory, including archives larger than the former 64 MiB limit. New DARE 2.0 files bind the original filename and site key; legacy v1 recovery remains supported. Remote readback receipts are authenticated and failed uploads retain local backups.

## [0.18.2] - 2026-10-28

### Added

- Send one operational message with `gorun mail send --message-stdin` through saved encrypted SMTP or Resend settings, without starting HTTP or background workers. Output distinguishes provider acceptance from unverified inbox delivery.

### Fixed

- Resolve native sitemap redirects to final same-origin indexable destinations, including populated localized listings; omit unsafe destinations and deduplicate final URLs without HTTP requests or redirect hit increments.
- Check the selected SMTP/Resend provider and explicit form recipients in site readiness. Keep configuration, provider acceptance and inbox receipt separate, with no message send or disclosure of addresses and secrets.

### Security

- Update `golang.org/x/net` to 0.62.0 for HTML parsing/rendering advisories GO-2026-6860 and GO-2026-6866, and request Go toolchain 1.27.3 for certificate-trust advisory GO-2026-6809.

## [0.18.1] - 2026-10-28

### Changed

- Update the SQLite engine to modernc.org/sqlite 1.61.0 and refresh its transitive dependencies.
- Verify expired connectivity evidence explicitly while retaining current-base security fixes.
- Read accepted, active and last update facts in one database snapshot so background acceptance cannot produce contradictory status.

## [0.18.0] - 2026-10-26

### Added

- Section library: **Text and media rows** (alternating image and copy) and a **Feature switcher**
  (exclusive disclosure panels: one open at a time, keyboard-accessible, no JavaScript) join the
  native sections, and steps may carry an image. They use the existing registry, renderer, editor,
  validation and layout API/MCP operations; the content sanitizer keeps only the switcher's
  generated `gp-switch-<id>` group name.

- Section library: a **Searchable directory** lists the published items of a chosen public content
  type in the page language, narrowed by a plain `q` search form on the same page (no JavaScript,
  up to 24 items, with a result count and a show-all link). Builder-generated `gp-` classes may now
  contain underscores so type slugs such as `case_study` survive the sanitizer.

- Image focal point: the media library, `PATCH /api/v1/media/{id}` and the MCP tool `update_media`
  set an optional focal point per image (additive migration). `{{img}}` prints it as
  `object-position`, so a theme that crops images keeps that part in view; it already prints width,
  height and alt, and nothing for missing media. The theme contract documents the shared image,
  role-token and no-JS behaviour rules for home, article and archive templates.
  The contract also requires an image-only link to carry an accessible name even when the image's
  alt is empty (named via text, `aria-label`, non-empty alt, or removed from the accessibility tree
  when a sibling link names the destination), enforced across the shipped themes by a new acceptance
  test.

- Guide series: a `series` taxonomy and an indexed `series_order` field on posts (additive
  migrations, only when absent). `{{series .}}` returns the series' published parts in the
  article's language, in series order, with the article's position and its previous and next part.
  Drafts, private parts and other languages are never listed or counted. The series archive lists
  the whole series in that order, and the default article shows a series navigation. No read
  progress is shown or stored.

- Filterable libraries: type and term archives filter by the type's taxonomies and indexed select
  fields from the query string (`/blog?category=guides&level=advanced`), over published public items
  in the page language. `{{libraryFilters .}}` returns groups with facet counts, active filters and
  remove/clear links; unknown keys and values are ignored and never echoed. Page links keep the
  filters. The default theme shows filter groups, the result count and a filtered empty state.

- Purpose pages: Content → Pages → "New page from a purpose", `POST /api/v1/builder/pages` and the
  MCP tool `create_purpose_page` create a private builder draft for an about, service, methodology
  or contact page. The hero takes the author's title; every other section starts empty and hidden
  with only a structural heading, and a contact page shows the real contact form. Nothing invented
  is published.

- Dashboard setup checklist with permission-aware configuration and saved evidence, contextual actions, and collapsed diagnostics while preserving saved personal layouts.
- Independent experimental Edge instance registry and explicit Cloudflare creation plans: separate Worker/D1/private R2 resources, encrypted per-instance manager keys, pinned embedded runtime, durable checkpoints, and identity verification before acceptance. No Full content cloning or automatic provider retry/deletion.
- Page composition contract for themes:
  - `{{destination "contact"}}` resolves an about, service, methodology or contact page in the
    current language, through translations, and marks a page in another language as a fallback
    instead of guessing a localized URL.
  - `{{related}}`, `{{adjacent}}` and `{{termsOf}}` return only published public items of the same
    type and language.
  - A `purpose` field on pages selects `page-<purpose>.html`.
  - Default-theme components for article meta, table of contents, related articles, previous and
    next, and an archive category filter render only when their data exists. The default article,
    archive and term pages use them.

- Core site stylesheet (`/static/site/core.css`), served from the binary with a content hash and
  linked by `{{sections .}}` in every theme. It holds zero-specificity element defaults for forms,
  tables, code, quotes, messages and long content, plus the utilities of the shared functional
  templates scoped under `.gp-core` without a reset. Theme rules always win; the shipped themes'
  own pages render with identical computed styles. Store buttons now take the theme and identity
  colour tokens. The theme contract requires a head without `{{sections .}}` to link the core
  stylesheet itself.

- Releases publish `release-index.json` for staged updates. It lists the container image with its
  pushed digest, the four binary archives with their `SHA256SUMS` digests, and every migration the
  release ships. Point `GORUN_UPDATE_SOURCE_URL` at it and the update preflight checks migrations
  instead of reporting `release_data: unknown`. Themes are left out on purpose: a site may run its
  own theme, so that check stays unknown. `gorun release-index --artifact ID=sha256:DIGEST` prints
  the same document for a custom build. Releases up to 0.17.0 have no index.
- README diagrams in English and Arabic: how an agent action gets approved, and how GoRun fits
  together. One script generates all four SVG files, and CI fails when they drift from it.

### Changed

- Builder identity now accepts a light brand accent (for example amber): instead of requiring white
  button labels and rejecting it, it derives a readable label (white, near-black or black at WCAG AA)
  the same way the theme identity layer does, and the builder's brand CSS emits the matching
  `--on-accent`/`--gp-on-accent`. For any opaque color white or black always reaches AA, so a readable
  label always exists; every previously valid accent stays valid. The builder now follows the theme's
  rule via `brand.OnAccent`; sharing one implementation with the theme layer is deferred to a later
  change.
- The documentation index links every guide (35 were missing), and CI checks that it stays that way
  and that README and index links resolve.
- READMEs: corrected stale facts (seven role templates, the recipe shipping since 0.11.0, Edge
  without MCP, version-neutral Docker and archive commands in Arabic) and described staged core
  updates instead of saying no updater exists. The architecture guide lists all 25 core modules.

### Security

- SaaS billing hooks update only the matching plan (owner matches require a plan), so one
  subscription event cannot re-enable or suspend every entitlement a user owns.
- Admin refunds call Stripe first with Idempotency-Key `refund:{orderID}`, then claim the
  order in SQLite. A provider failure leaves the order retryable; concurrent clicks still
  share one Stripe Refund.
- Assigning a user role requires `CanGrant` on that role's permissions: `users.manage` alone
  cannot mint or promote an administrator.
- MCP `get_logs` requires `audit.read` and returns only the caller's audit rows (IPs
  omitted). Site-wide failed/dead job listings stay on `system.health` (admin / REST).
- Backup manifests may carry an HMAC of the file digests under the site secret. When a key
  is supplied, Inspect / Restore / verified prune require a matching HMAC (stripping the
  field is blocked). CLI inspect/restore also honour `GORUN_SECRET_KEY`; staging `--from`
  signs only with the source `secret.key` and never generates into the source tree.
- Provisioning ops are claimed atomically as `running` before the remote call so two workers
  cannot both execute the same op; a stale `running` row may be reclaimed after two minutes.

### Fixed

- The appearance report's `link` colour role now reports the readable link ink the renderer actually
  emits for `--link` (derived from the accent against the effective identity background), instead of the
  raw accent. A light accent such as amber reported `#f5b800` as the link colour while the page rendered
  a darker readable shade; the `accent` role still reports the raw accent, and unknown states are kept.
- Identity layers no longer combine into unreadable text:
  - The dark scheme redefines every surface and text token, including headings, secondary text,
    the third panel, accent tints, link and hover colours and the status colours.
  - Text in the accent colour (links, accent ink) is computed to reach 4.5:1 on the page
    background, while fills keep the chosen accent.
  - Saving the identity checks contrast against the background that renders (dark scheme, then
    builder, then theme), so dark text on the dark scheme is refused.
  - The header logo follows the page background instead of the visitor's system setting. A theme
    opts into following the system with `color-scheme:auto`.

- Store, cart, checkout, account, product and intake pages are styled under every theme. They
  come from the default theme's templates but relied on stylesheets only the default head linked,
  so under business, portfolio and magazine they had unstyled forms, no side padding and, on the
  cart, unreadable outline buttons. Even under default, the password sign-in and registration
  forms had invisible fields and unstyled buttons.

- A settings change no longer goes unseen by the server's settings cache. The cache compared
  SQLite's `data_version`, which is per connection: it ignores the connection's own commits, and
  two pool connections could report the same number across a write. A theme variant, locale or
  other setting saved by direct SQL, or by a raw write on the server's own pool, could keep
  rendering the old value. A `settings_revision` counter, advanced by triggers on every settings
  write, now decides when the cache is dropped.
## [0.17.0] - 2026-10-23

### Added

- Page builder native section opt-in (`library: "sections"`): editable hero, feature cards,
  steps, comparison, FAQ and product previews use the existing theme section stylesheet.
  Version-1 legacy documents keep their rendered HTML; mixed layouts preserve one page h1.
  Native fields are bounded and escaped, comparisons keep a labeled keyboard scroll region,
  and CSS interface illustrations are explicitly labeled. Saving remains draft-only until publish.

- Consent-bound, read-only page review tasks (WorkAgents): an operator previews the exact bounded
  page copy and resolved provider destination, then approves one idempotent task; the task screen
  and the page editor sidebar show its status and validated advisory findings. Approval pins the
  owner, page snapshot, agent, destination and configuration revision; workers recheck access and
  consent, use a bounded timeout and at most three explicit attempts, and never resend interrupted
  work. Findings are untrusted plain text, validated and escaped. The task cannot edit content or
  settings, create drafts, publish, or run tools or server commands.

### Changed

- Generated logo proposals remain selectable after unrelated identity draft/live edits. Selection
  compares only the chosen logo slot and active theme, merges into the latest draft atomically,
  and rechecks module activation inside that transaction. Full generation approval and the
  candidate's original selection token remain strict; conflicting target changes retain the
  private proposal instead of requiring another paid generation.

- Logo generation audits record the full approved contract: a stable approval hash binds the owner,
  identity draft revision, destination and capability fingerprints, quote version and exact payload
  hash. Stored reviews stay immutable when a caller changes its returned copy, and a rejected
  attempt by another user is audited with the original contract without consuming the owner's
  consent. No credentials or raw prompts are stored.

### Fixed

- Builder theme previews inline saved builder identity tokens when no explicit override is supplied,
  while public pages keep their cached identity stylesheet URL.
- Native section buttons outside prose containers keep their on-accent text colour,
  including hover, above later anchor resets; ghost buttons keep the theme ink colour.
  The native-builder browser contrast regression measures computed colours instead of
  relying on stylesheet order or a changed fixture palette.

### Known limits in this release

- Page review tasks read saved page copy and hierarchy plus locale, template and theme identifiers;
  they do not inspect screenshots, rendered CSS or layout and do not prove visual quality.
  Cancellation cannot recall bytes already sent to the provider.
- Page reviews, AI identity suggestions and logo generation were tested against deterministic fake
  providers only; no live AI or image provider was called for this release.
- The remaining 0.16.0 limits still apply (provider integrations, Stripe live mode and the Edge
  Worker verified with fakes and local workerd only; no MCP operation test; update preflight reports
  `release_data: unknown`; module activation applies at next boot; appearance is not
  browser-computed). Two 0.16.0 limits are resolved here: a generated logo stays selectable after
  unrelated identity edits, and builder previews apply a saved builder identity.

Existing installations keep content, media, settings and themes. Schema changes are additive.
Publishing this release does not upgrade a running site.

## [0.16.0] - 2026-10-23

### Added

- Section library pilot (`themes/default/assets/sections.css`, shared by every catalog theme):
  hero variants (`gp-s-hero-split`, `gp-s-hero-centered`, `gp-s-facts`), feature cards with
  CSS-drawn icon tiles and a featured card, steps on a connector track, a `gp-s-flow` diagram,
  a `gp-s-compare` table with a highlighted column, FAQ with plus/minus markers, a
  `gp-s-preview` window frame (real screenshot or drawn interface) and a `gp-s-cta-panel`.
  Everything is static CSS and data-URI SVG masks coloured from the theme tokens; motion stops
  under `prefers-reduced-motion`; RTL and 375 px covered by `e2e/tests/sections-pilot.spec.ts`.
  The stylesheet is now a used asset: the new `{{sections .}}` head func links it only on pages
  whose content carries a `gp-s-` class (it was loaded on every page before), so pages without
  sections load less CSS than on 0.15.1.
- Section backgrounds as identity tokens: `identity_pattern` (dots, fine grid, geometric
  lines, concentric circles, waves, paper, solid), `identity_pattern_density` and
  `identity_pattern_color` under Appearance → Theme settings → Design. `/site/identity.css`
  carries only variables; the drawings live in `sections.css` and a section's own
  `gp-s-bg-<name>` modifier still wins. Validation record and screenshots in
  `docs/validation/sections-pilot/`; Basecoat evaluated there and not added.
- `pkg/cli/theme_switch_test.go`: switching through every bundled theme keeps content, media,
  menus, site identity, custom CSS and per-theme settings, and renders both locales, inner pages,
  search and the 404 page with the site's logo, title and menu; every bundled theme renders
  without the commerce, saas and membership modules and their routes are absent.
- Store settings show the current Stripe mode as a badge and report each mode in three separate
  states: configured, authenticated (a read-only **Verify key** call tied to the stored key) and
  webhook delivery verified (signed events from Stripe only; the local test event never counts).
  Switching to live now needs an explicit confirmation and server-side checks (live key present
  and not test-prefixed, live webhook secret, Stripe reports a live key); a refused switch saves
  nothing. Orders and Stripe events record the mode that created or verified them and Orders
  shows it; a test order is never paid by a live-signed event and refunds use the order's own mode.
  A key whose prefix contradicts its slot (live key in the test slot, test key in the live
  slot) is refused on every save. Delivery evidence is bound to the credentials in place when it was verified, so rotating a
  webhook secret or changing the account key starts again from "unverified". Fresh installs
  (stamped `kernel.install_epoch` by the kernel when it creates the database) start in test mode;
  upgraded sites keep their effective mode and historical orders are never relabelled.
- `docs/BOUNDARIES.md`: the core / theme / built-in module / external extension boundary map with
  the import graph (generated and checked by `internal/kernel/boundaries_test.go`), runtime
  contracts (services, hooks, job kinds, crons, routes, API operations, MCP tools, permissions,
  theme helpers), the audit findings and the `CoreModules` decision. The test also fails on an
  undeclared import between feature modules, on Go code under `themes/` or `patterns/`, and on a
  `pkg/` contract package importing `internal/`.
- **System → Modules** (`/admin/system/modules`, `system.health`) and `GET /api/v1/system/modules`:
  a catalog of every built-in module, core service (forms, storage, backups, mail) and installed
  external extension with its function (ar/en), source, version, compatibility, declared
  dependencies and dependents, permissions, what it registered in this process (observed by the
  kernel: permissions, API operations, MCP tools, job kinds, crons, admin navigation and widgets,
  theme funcs and kinds, services published and looked up, hook subscriptions), activation state
  (booted, desired, pending restart, forced by config), configuration verdict and queued/parked
  jobs, plus actionable messages (dependency off and its consequence, parked work, restart needed).
  `PUT /api/v1/system/modules/{name}/activation` (`settings.manage`, audited `module.activation`)
  and the page's button switch an optional module for the next boot. See `docs/MODULES.md`.
- Kernel: `kernel.ModuleRegistration` on every `ModuleState` (what a module registered) and
  job parking for disabled modules: at boot the queued jobs of a module that is off are parked by
  its last known job kinds (`kernel.inventory.<name>.job_kinds`) with the reason
  `module <name> disabled`, never run, failed or deleted; enabling the module releases them
  unchanged. Accessors `hooks.Registry.Subscriptions`, `jobs.Queue.CronNames`,
  `jobs.Queue.QueuedByKind`, `ThemeRegistry.Kinds`, `AdminRegistry.NavIDs`, `ServiceRegistry.Names`.
- Design variants are declared per theme in `theme.json` `supports` as `<slot>:<value>` and resolved
  by the new `{{variant "<slot>" .}}` template func with a `native` fallback for undeclared, unknown or
  hand-edited values; Theme settings offers only declared options. New `single_style` (`wide`,
  `centered`) and `archive_style` (`grid`, `compact`) settings for the default, business, magazine and
  portfolio themes, implemented by the shared `variants.css`, `list-grid`, `list-rows` and
  `list-variant` components; `archive_style` applies to post archives, taxonomy pages and search
  results alike. Upgrade note: a custom child theme that rendered `header_style`/`footer_style`
  through the inherited catalog parts without declaring `header:*`/`footer:*` in its own
  `supports` now renders `native` until it declares the variants it implements.

### Changed

- Launch, WorkAgents, WordPress Migrator, MCP and Extensions now implement the optional-module
  gate and remain enabled by default. Their activation configuration, previously ignored for
  these always-on modules, now controls the next boot without deleting data. WXR import and
  dry-run refuse a disabled migrator; Membership hides its Agents link when WorkAgents is off.

- Existing `gp-s-*` blocks look different: pages already written with the section library
  (the starter About page, any page built from `docs/THEMES.md` → "Section library") get the
  pilot's eyebrow dot, card shadow and hover lift, numbered step badges on a track, FAQ
  plus/minus markers and drawn check marks without any markup change. Colours, fonts and
  corners still come from the theme tokens; nothing moves or changes size except the hero
  eyebrow spacing and the step badge.
- Commerce, saas and membership are optional modules behind the existing `kernel.OptionalModule`
  gate, **enabled by default** so existing installs boot the same set of modules. They answer with
  the new `kernel.AddonEnabled`, which reads the site setting `addons.<name>.enabled` (JSON
  boolean; missing means enabled). `GORUN_ADDONS` / `[addons]` mode `disabled` now switches an
  optional module off (restrict only: `enabled` and `auto` leave the decision to the module); a
  mode set for a module that is not optional is logged and ignored. `gorun migrate` applies the
  same selection as `gorun serve` (`kernel.MigrateAllWithConfig`). While a module is off its
  public routes, API operations, job kinds, crons, admin pages, theme kinds and hooks are absent
  and its tables are kept; re-enabling reads the same data back.

### Improved

- Integrations keeps saved results updating while checks are pending, with bounded background
  refresh, offline/hidden pause, preserved form drafts and compact bilingual resource tables.
  HTML inventories use 100-row pages and saved-data search; API snapshots remain complete.
- Worker identity reports reuse one configuration snapshot instead of rereading settings per
  identity. Local large-inventory benchmarks and their limits are recorded under `docs/reports/`.

### Fixed

- Builder previews inherit the selected theme's linked styles in their public cascade order
  instead of adding unused builder styles or inventing an unsaved builder identity; Docs
  sections stay within the viewport on narrow screens.
- Appearance → Identity keeps the history Revert action reachable on mobile above the fixed
  Agents dock. Browser acceptance covers Save draft, Apply and Revert across bundled themes,
  Arabic/English and mobile/desktop viewports.
- Builder preview of a page never published through the builder keeps the builder stylesheet on
  the Default, Magazine, Portfolio and Docs themes, matching the published page.
- Logo image requests wait for the provider's response headers for the whole 90-second request
  instead of 20 seconds, so a slow, non-streaming generation is no longer abandoned mid-billing.
- Standalone Membership and SaaS pages keep their styles and service-aware navigation when
  optional account add-ons are off. The module catalog explains Commerce-dependent customer
  sign-in availability; its 503 response follows the request locale for title and direction.

- Historical Cloudflare accounts, permissions and resources cannot authorize current R2 bindings
  or Worker identity checks. Configuration changes during these operations return conflict.
  Failed local reads and malformed saved results appear as unavailable rather than empty success.
- Bundled themes: the header no longer shows a fallback "Search" button beside an existing search
  control (business, docs, portfolio on phones, magazine), so a configured CTA (`cta_label` +
  `cta_url`) is the only button there; Business keeps its search field usable at phone widths
  (the field no longer collapsed beside a full-width button) and shows "Nothing published yet."
  on a home page without posts instead of an empty band; the default theme's phone header puts
  the CTA, language switch and menu toggle on one row instead of stacking them beside the title.
- Default theme store pages (cart, checkout, account, product quantity) use translation keys
  (`store.*` in `themes/default/lang`) instead of Arabic-only copy, so an English store reads in
  English; the account page no longer hard-links optional modules' pages (`/agents`, `/saas`).

### Identity

- Appearance → Identity (`/admin/appearance/identity`) is now one page, owned by the theme module,
  for the site identity contract: four logo slots (`site.logo*`), name and tagline, accent /
  background / text with a WCAG contrast check, Arabic heading and body fonts plus a new Latin
  font (`identity_latin_font`), scheme, corners and a new spacing scale (`identity_spacing`),
  header link and custom CSS. Edits go to a per-theme draft rendered by a live preview of the real
  site (home or post, desktop or mobile, Arabic or English); **Apply** writes the live
  `theme.<slug>.identity_*` and site keys in one transaction and records a revision (last 10);
  **Revert** restores an earlier identity without touching content. The builder's `builder.identity`
  stays a fallback layer and can be imported into the draft; its separate identity form is removed.

### Optional modules

- Optional Identity logo workflow: explicitly bind an encrypted AI profile to a compatible PNG
  image protocol and operator estimate, review the exact request before generation, preview a
  private ephemeral candidate, then import a local logo/icon derivative into one identity draft
  slot. Imported media is public by URL; live identity changes still require Apply.

- New optional module `identityai` (switchable in System → Modules via `addons.identityai.enabled`): Appearance →
  Identity AI asks a saved text AI connection for colours, fonts, taglines and a written logo brief
  after the operator previews the exact request and approves its estimated cost; results go to the
  identity draft only. This stage is text only: no image, vector or animation is produced or
  claimed here; static logo images come from the separate Identity logo workflow above.
  See `docs/IDENTITY-AI.md`.

### Known limits in this release

- AI identity suggestions (`identityai`) and logo drafts (`identitylogo`) were tested against fake
  providers only; no live AI or image provider was called. Animated or vector logos are not produced.
- A generated logo candidate can only be selected while the whole identity is unchanged: any other
  identity draft or live edit made after review makes Select fail and asks for a new review, even
  though the paid candidate is still viewable for 30 minutes. Select it before editing the identity.
- A site-starter preview run that carries no identity of its own does not apply a saved
  `builder.identity`, although the published page uses it; ordinary builder previews are unaffected.
- Module activation changes apply at the next boot; the Modules page shows "pending restart" until then.
- Only commerce, media and mail publish module configuration requirements; other modules report
  `module_publishes_no_requirements` instead of a configured verdict.
- Integrations (Cloudflare API, R2/S3, SMTP), Stripe live mode and the Cloudflare Edge Worker were
  verified with fakes and local workerd only; behaviour against the real providers is not proven here.
- MCP connections still have no operation test: invoking a tool would execute a remote action.
- Staged-update preflight against the target still reports `release_data: unknown`: the release
  workflow does not yet publish migration and theme lists in a release index.
- Appearance reports declared and effective tokens with provenance, not browser-computed CSS.

Existing installations keep content, media, settings and themes. Schema changes are additive.
Optional modules stay enabled by default. Publishing this release does not upgrade a running site.

## [0.15.1] - 2026-10-22

### Fixed

- `GET /api/v1/site/info`: every `logos.*.url` value now carries provenance. When a logo is not
  configured, its media id no longer exists, the media module is absent, or the mark comes from
  the theme manifest, `url` reports the same source and reason as the logo itself instead of an
  empty value. Found during the 0.15.0 rollout; no change to site content, settings or logos.

## [0.15.0] - 2026-10-22

### Staged update lifecycle

- Replace the single deploy request with a persisted operation whose phases — compatibility,
  release verification, backup, activation, health and links, final acceptance — are recorded
  independently with status, timing, result, retryability and remediation. A requested or queued
  deployment is never reported as a completed update: activation passes only when the serving
  process reports the expected identity, and acceptance only after every required check passes.
- Add a durable data-directory lease shared by updates, backups and restores (`409` with the
  owning operation), a resumable lifecycle job with heartbeat fencing, and boot/cron reconciliation
  that continues an activation whose identity now serves and marks anything else `interrupted`.
- Add a trusted release-index source (`GORUN_UPDATE_SOURCE_URL`, digest-verified) and a deployment
  adapter contract with Coolify (existing operator configuration) and manual activation. On a health
  failure after activation, a compatible prior artifact is re-activated on the current data when no
  migration was applied; a database or media snapshot is never restored automatically.
- Document `GET/POST /api/v1/system/update` and `/api/v1/system/update/operations[/{id}]` in OpenAPI.

### Identity and appearance

- Add `site.logo_dark`, `site.logo_light` and `site.icon` to General settings, the settings API and
  the MCP settings tool, with the same media validation as `site.logo`. Themes may ship marks in
  `theme.json` `logos` (files under `assets/`); site settings always win. New template funcs
  `{{logo "dark"}}`, `{{themeLogo "icon"}}`, `{{brandImg}}` and `{{favicon}}`; every shipped theme
  header, footer and head uses them, keeping the existing markup when no variant is set.
- `GET /api/v1/site/info` resolves every logo variant with explicit precedence and `fallback`, and
  reports the site-served `/media/` path beside the storage URL so a logo that renders on pages is no
  longer reported unavailable when its storage URL is signed. Appearance now separates `declared`
  theme values from effective ones, lists `overrides` with provenance, and reports scheme, radius and
  custom CSS status; undecidable values stay `unavailable`.

### Capability evidence

- `GET /api/v1/site/capabilities` now separates available, enabled, configured, connected and
  operation-tested, with each piece of evidence bound to the configuration revision and expiring
  after 7 days (`stale` / `expired` keep the recorded result). Modules publish configuration
  verdicts with a reason and repair step (`system.capabilities.modules`); the mail service is listed.
- Add explicit, permissioned operation tests that run as isolated background jobs: S3 write/read/
  delete of one probe object, one tiny AI completion, one mail to the requesting operator
  (`system.capability_test`). Connectivity checks can be queued through the API and run on a
  12-hour schedule; MCP has no operation test by design. The storage new uploads use (managed
  destination, configured bucket or local disk) has its own operation test, and the media module
  reports its configuration from that storage.

### Background observations

- Add durable, revision-fenced observations for expensive or external checks: pages and read-only
  APIs serve the last saved result with its age and state; refreshes are bounded background jobs
  (timeout, limited retries, atomic deduplication, per-kind concurrency cap); results for edited or
  removed configuration are discarded; a failed attempt keeps the last success visible. The release
  index and billing-server reachability now use this path, so System Health never calls a server.
- Job workers only claim kinds with a registered handler; work of a disabled or missing module waits
  unchanged (`parked`) and is released when the handler returns. Health reports parked counts.
- Document `/api/v1/system/observations` in OpenAPI.

### Scheduled encrypted remote backups

- Allow explicit opt-in to upload verified scheduled backups to the active R2/S3
  backup destination; protect the new local pair while keeping configured
  retention bounded during upload failures.
  Keep the last fully acknowledged upload separately from the latest attempt,
  including an explicit warning when its local receipt could not be saved.
- Run scheduled snapshots/uploads in a deduplicated background job, and pause
  uploads when the selected destination is disabled or replaced.
- Add bilingual backup controls, remote failure warnings in System Health, and
  documented `GET/PUT /api/v1/system/backups/schedule` operations.

### Integrations hub

- Add Settings → Integrations: an encrypted Cloudflare API token with account selection and
  per-scope permission lamps (token verify, R2, D1, Workers) refreshed as background observations;
  paginated inventory of R2 buckets, D1 databases and Workers with an explicit incomplete state;
  GoRun Edge confirmed only through the manager identity check (association recorded as
  `workers_dev_host` or `operator_asserted`, never inferred from a name); binding an existing
  bucket as media or backup destination with separate prefixes; and an SMTP section reusing the
  mailer with a rate-limited, fully audited test message. Discovery never creates or modifies
  resources. Mail operation evidence is re-bound to the provider and reply-to settings, so saved
  mail evidence goes stale once after upgrading.

### Known limits in this release

- MCP profiles have no operation test: invoking a tool executes a remote action, so `tested` stays
  `false` for MCP and only `initialize` + `tools/list` connectivity is recorded.
- Modules other than commerce, media and mail do not publish module-level configuration requirements
  yet; the capability report says `module_publishes_no_requirements` rather than guessing.
- Staged updates through Coolify work for Docker-image resources only (pinned tag); git-built
  resources are refused. Schema/theme preflight against the target needs the release index to publish
  `migrations`/`themes`; otherwise it records `release_data: unknown`.
- Appearance reports declared and effective tokens with provenance; it never claims browser-computed
  CSS, and custom CSS makes effective values unavailable while the declared layer stays.

Existing installations keep data, settings, themes and saved checks; all schema changes are additive
(`jobs.parked_reason`, `observations`, `update_operations`, `update_phases`, `ops_leases`).
Publishing this release does not upgrade a running site process.

## [0.14.1] - 2026-10-21

### Edge

- Content filters apply status/language before the result cap and preserve Unicode-aware title/type search. `%` and `_` are literal characters. Searches stop at 100 matches; a bounded scan that cannot finish returns an explicit error instead of a false empty result.
- Creating or rotating the primary manager key redirects and shows the current key once. Reloading does not issue another key; a key rotated or revoked before the redirect is consumed is withheld, and logout clears its handoff cookie.
- Saving or checking Edge settings uses atomic writes. Connection checks read one consistent configuration and discard results if the saved origin or encrypted key changed while the request was in flight. Failures preserve the last stored configuration without reporting success.

Existing installations keep content, settings, credentials and themes; no schema migration is required.
Publishing this release does not update an existing Full site or deploy a Cloudflare Worker.

## [0.14.0] - 2026-10-21

### Shared core discovery

- Add public `/api/v1/site/info` with the running build, existing site identity/logo, supported locales,
  and active theme appearance declarations with provenance and explicit unavailable values. Keep
  the existing authenticated `/site` contract and downstream theme services compatible.
- Separate protected `/api/v1/site/runtime` details behind `settings.manage`; document both in the
  generated OpenAPI contract. Discovery does not alter site content, settings, themes or media.
- Add `/api/v1/site/capabilities` behind `system.health`, separating module availability/activation,
  local connection configuration, and saved connectivity evidence from operation verification.
  Preserve legacy probe records and bind new checks to the configuration revision without a SQL migration.
- Document follow-up acceptance criteria for staged updates and durable background checks, including
  runtime rollback without overwriting newer data with a pre-upgrade database.

Existing installations keep data, settings and themes. Publishing this release does not upgrade a
running site process. Background observation and staged runtime updates remain follow-up work.

## [0.13.0] - 2026-10-21

### Edge on Cloudflare

- Add a Deploy to Cloudflare button for the experimental Edge edition. Cloudflare clones `edge/`, provisions the D1 database and private R2 bucket from `wrangler.jsonc`, applies the Edge migrations, loads the synthetic preview, and deploys the Worker. The published address is the site, managed from `/admin` on that origin with the owner key. This does not install the Full binary.
- Shape the Edge owner admin as a miniature of the GoRun workspace: sidebar, content counts, status badges, and a split editor. Agents, uploads, and the rest of the Full dashboard stay out.
- Add content search, status, and language filters, status tabs, and the public link on a published editor. Add a Managers button that issues one primary key for GoRun. GoRun stores that key encrypted under Settings → Edge and checks `GET /api/v1/manager`. The check confirms identity only.

Existing installations keep data and settings. Publishing this release does not upgrade a running GoCloud/site process, and it does not install the Edge Worker onto an existing Full site.

## [0.12.0] - 2026-10-21

### Commerce launch checklist

- Add **Commerce → Launch store** (`/admin/commerce/setup`): read-only checklist for Stripe keys, webhook URL, billing servers and sellable provisioning products, with links to settings and docs. Store settings registration copy uses i18n catalogs (EN/AR).
- Seed three **inactive example products** on first boot (`example-provisioning`, `example-service`, `example-digital`) so operators can learn each product kind before going live.
- Add **Orchestrator** agent role template (7th example) and an inactive **Example: Orchestrator** workagent profile per admin on first boot.

### Stripe subscriptions

- Sell a plan as a Stripe subscription or a one-time payment from the same store. Checkout reuses
  the Stripe customer, records subscription and invoice rows, and lets billing status turn access
  on, into a grace period, or off. Customers open the billing portal from `/account`. Admins refund
  a PaymentIntent from the order screen. Test and live webhook URLs are separate, and plugins can
  subscribe to `subscription.activated`, `subscription.past_due` and `subscription.canceled`.

Existing installations keep data and settings. Publishing this release does not upgrade a running GoCloud/site process.

## [0.11.0] - 2026-10-20

### Pattern plugins (site layouts)

- Adds a declarative **pattern** layer (`patterns/`, `internal/pattern`, `pkg/patternkit`) so opinionated page layouts sit above theme identity and below site overrides (`draft → override → pattern → theme`) (#105).
- Ships four first-party starters: `editorial`, `company`, `showcase`, `guidebook` — selectable under **Appearance → Patterns** independently of Themes (English and Arabic admin copy).
- Setting `site.pattern` records the active layout; clearing it restores the theme’s own templates. Pattern assets are served at `/patterns/<slug>/assets/`.

### Theme catalog as identity systems

- Treat ship-with themes as **identity systems** (type, color, spacing, chrome), not
  site-pattern packs. Display names: Classic, Modern, Minimal, Serif, Docs (Arabic:
  كلاسيكي، حديث، بسيط، سيرف، توثيق). Slugs stay `default`, `business`, `portfolio`,
  `magazine`, `docs` — no install migration. Full magazine/business/portfolio *layouts*
  move to pattern plugins (#104).
- Refresh identity tokens across the three looks (editorial, clean-technical, warm-local)
  and regenerate admin `screenshot.png` previews. Update starter / launch copy and docs.

### Canvas MCP/REST read parity

- Add grant-scoped `list_canvases` and `get_canvas` MCP tools plus resource `gorun://canvases/{id}` (#91).
- Mirror the same reads on `GET /api/v1/canvases` and `GET /api/v1/canvases/{id}` for REST keys (agent keys remain refused on `/api`).
- Agent keys see only boards with an explicit read grant and only grant-allowed cards/edges. No public anonymous canvas routes.

### Agents: Updates Researcher recipes

- Editable connection recipes for the Updates Researcher story (#100), plus save-failure /
  keyboard-overflow fixes (#103). README shows the working story (#102).

### Canvas card and note presentation

- Refine all canvas card types and provide a read-only full-note reader (#99).

### Backup inspect readiness clarity

- Distinguishes `local_ok` (local checksums and database integrity passed) from `review_required` (site-specific cutover warnings such as external media) and `blocked` (restore refused) (#94).
- Moves expected recovery requirements (secrets, themes, stopped writes, remote copy) into a `cutover_checklist` so a healthy local backup is not framed as a failed preflight.
- Updates English and Arabic admin inspect copy and operator docs accordingly.

### Site identity on first-run setup

- Collect site name, optional tagline and language during `/admin/setup`, and require a site name on the workspace first-run path when it is still empty (for example after CLI admin creation). Public pages no longer stay on the generic GoRun title until Settings (#96).
- Reject clearing `site.title` to empty in General settings / MCP `update_settings`. Site readiness fails when the title is missing. `gorun start` first-login onboarding is unchanged.

### Admin navigation drag-and-drop

- Admin `/admin/navigation` supports drag-and-drop reordering of sidebar groups
  and items (with existing arrow / Alt+arrow keyboard fallbacks), persisting
  through the current `item_order` / `group_order` preferences (#98).

### Content locale follows the editor, not only the site default

- New content defaults to the request/admin UI locale when one is present, instead of always inheriting `site.locale`. An English admin drafting on an Arabic-default site stores `en` unless they choose otherwise (#90).
- The create editor shows an explicit **Content language** picker (defaults to the admin chrome language). REST/MCP create without `locale` follows the same request-locale-then-site-locale rule.

### Performance

- Cache settings reads in process memory (invalidate on Store writes and when
  SQLite `data_version` advances, so out-of-band SQL updates are visible) and
  memoize `setting` / `menu` template lookups per render (#95).
- Local `make loadtest` / `tools/loadtest` now boots the spawned serve process
  with `GORUN_ENV=prod` by default (cached themes), matching shipping behaviour.
  Use `-serve-env dev` for the previous hot-reload measurement path (#92).

### Security

- Refresh `SECURITY.md` supported versions for the 0.11 line (0.11.x / 0.10.x / 0.9.x).
- Harden `gorun start` LAN preview: treat locale-prefixed privileged paths the same as
  unprefixed ones, and keep private intake (`/reports`), public forms (`/forms`) and
  customer `/start` on loopback only (alongside admin, API, MCP, accounts and checkout) (#89).
- Redact locale-prefixed magic-login paths (`/en/auth/magic/…`, `/ar/auth/magic/…`) in
  request logs the same way as `/auth/magic/…`.

### Documentation

- Refresh the root README: concise product framing, quick start, identity themes
  versus pattern plugins, grant-scoped canvas reads, and a lightweight animated
  SVG hero (`assets/branding/readme-hero.svg`) (#106).
- Bilingual product screenshot refresh for the README campaign story (#93).

Existing installations: theme slugs and settings preserved. Selecting a pattern is opt-in
(`site.pattern`). Display names and screenshots change only; layouts move to Appearance →
Patterns. Publishing this release does not upgrade a running GoCloud/site process.

## [0.10.0] - 2026-10-20

### Reviewed canvas workflow suggestions

- Add optional workflow suggestions to the canvas list using the existing writing AI configuration. Show the recipient provider, model and host, plus the exact instructions and site-context prompt, before a separate approval and confirmation. Previewing never contacts the provider.
- Bind each expiring, owner-scoped, single-use review to the actual configuration snapshot and revision. Editing and restoring settings cannot revive old approval. A changed context or writing configuration requires a fresh review. Recheck the active user’s current writing permission before generation and accepting output; discard output if that permission is lost, or context or configuration changes.
- Use bounded, race-safe caches and idempotent Apply to create private boards. Suggested boards start without a bound executor, enabled schedule, grants or automatic execution. Existing canvas search, presets and private templates remain available.

### Honest extension installation methods

- Group the extension inventory by its recorded installation method: server directory, uploaded ZIP, or legacy method not recorded. Show the same method on extension details in English and Arabic, including mobile layouts.
- Preserve existing records, subscriptions and delivery history during the additive schema upgrade. Existing installations remain unknown rather than being labeled bundled or trusted. New installations record the method actually used, including a retained ZIP package later installed from a directory.

This release includes the independently reviewed repairs in #78 and #82. Installing it does not configure a provider, grant tools, run an agent or publish content automatically. Existing installations and accounts remain preserved.

## [0.9.0] - 2026-10-19

This release improves daily administration and adds inspectable agent role templates.

- Colored, labeled navigation categories and private Quick access shortcuts in the main sidebar, rechecking current permissions and visibility without changing roles. Legacy identity pins map to the authorized unified Site design entry.
- A unified Site design workspace for draft preparation and visual identity, with separate explicit save/activation, preserved deep links and a local identity sample.
- A refreshed default reading theme with genuine starter examples, a featured article, recent posts and guide links; existing authored content and stored identity are preserved.
- A work-first dashboard, explicit customization, clearer content publishing actions, page hierarchy, media list/details and guided website setup.
- Shared staff navigation for agent management and app subscriptions, with customer-facing routes and permissions preserved.
- A detailed MCP/AI/S3 connection directory with searchable columns, saved credential presence and historical test results. Browsing the directory never probes a provider.
- Six bilingual agent teaching roles, each combining five bounded skills. Team members can inspect the examples; authorized owners can prepare an unsaved bundle for an existing agent and explicitly review/save it.
- Clearer provider forms, role grants and before-save permission comparison, account audience filters, diagnostics and backup outcomes.
- Per-kind migration queue summaries distinguish completed items, preview plans, pending, failed and skipped items. Preview counts are not reported as imported content; completion remains separate from final validation.

Existing data and accounts are preserved. Agent templates do not grant permissions, install external clients, select a model, enable MCP tools, publish content or automate infrastructure. Connections still require explicit setup and testing. GoCloud operators update their running application manually.

GHCR access depends on package permissions. Public installer and binary archives do not require registry login.

## [0.8.0] - 2026-10-19

### Reviewed MCP tool execution

- Let an owned, named OpenAI-compatible managed text agent use an explicitly
  selected set of MCP tools. Discover and pin the server configuration, catalog
  and bounded input schemas; existing bundles stay disabled by default.
- Pause every proposed call for the owner's review of its destination, tool and
  exact arguments. Require recent authentication, reject replay and claim the
  attempt before making the call. Return its bounded text result to the model
  and save the final answer as a private canvas note.
- Preserve limits and consent across pauses and restarts. Revoking and restoring
  permissions cannot restore an old approval. Recheck source, graph, profile,
  model, bundle and owner authority at execution and result boundaries; never
  automatically repeat a call with an ambiguous external outcome.
- Restrict this increment to manually reviewed text runs, with at most three
  tool calls and four model turns. Scheduled and incoming-webhook runs cannot
  use a tool-enabled policy. Executable skill packages, unattended tool use and
  automatic publishing are not added.

### Separate Edge owner administration

- Add an optional, default-off owner interface to the standalone Workers/D1/R2
  edition. Generate its owner key through an offline operator command, store
  only the hash and rotate access without replacing content. Recovery revokes
  existing sessions; there is no public bootstrap or reset endpoint.
- Edit private drafts separately from published articles, review the exact saved
  version before publishing, restore saved revisions into drafts and export
  content without authentication state. Guard writes, revisions and audit
  records atomically against stale versions and expired or revoked sessions.
- Support compact English and Arabic owner pages, including mobile. Require a
  pinned origin, secure production cookies and same-origin CSRF protection.
  Keep public reads site-scoped, escaped and restricted to published content
  and explicitly public R2 records.
- Edge remains a separate experimental edition, outside the Full binary. Media
  upload, Full themes and agents, manager pairing, a supported public deployment
  template and an Edge benchmark are not part of this increment.
- Verify the owner flow through actual HTTPS on an isolated Cloudflare Worker,
  including offline initialization/recovery, private drafts, exact publication,
  Arabic mobile, export, unpublish and session revocation. Recheck public D1/R2
  boundaries and revoke temporary owner access, remove the test secret and return
  administration to disabled after acceptance. Record the source and limits
  without credentials; this is functional validation, not a performance result.

Publishing a release does not update an existing running installation.

## [0.7.0] - 2026-10-19

### Agent skills and connection bundles

- Manage a private bundle for an owned, active agent key: bounded inline skill
  instructions and reference text, plus multiple version-pinned MCP connection
  profiles. Review the combined effective instructions in the canvas before
  execution. Skills become part of real managed-text and external-agent requests.
- Recheck the current bundle version and authority at execution/result boundaries.
  Bundle changes retire previous incoming-event and schedule consent; restoring
  old text does not restore previous consent. Keep ownership, permission, size and
  configuration-version checks active when a saved profile changes or disappears.
- Show the saved discovery result and timestamp separately from live availability.
  Export a manifest without stored credentials or endpoint URLs for an external
  client to configure explicitly. Attaching MCP profiles does not grant every tool,
  install server packages or create an automatic managed-model tool loop.

### Current interface screenshots

- Refresh the English/Arabic README campaign story and admin screenshots for
  grouped navigation, contextual page links and the opposite-side agent drawer.
  Include real desktop and mobile captures using isolated synthetic data, with
  configured status distinguished from an online external client.

### Separate Edge read-only proof of concept

- Add a locally runnable Workers implementation with its own D1 schema and
  explicitly public R2 media. Scope reads to one site, expose published content
  only, escape text output and reject write/admin routes. Keep the prototype
  separate from the GoRun Full database and release binary.
- Test the Worker through the actual local workerd runtime with D1/R2 bindings.
  Remote Cloudflare deployment remains unverified; this is not a complete Edge
  CMS, manager pairing, a deploy template/button or an Edge benchmark result.

Existing sites require an operator deployment to receive application changes.
Publishing this release does not upgrade a running installation.


## [0.6.0] - 2026-10-19

### Admin navigation

- Group the admin sidebar into Home, Content, Website, Canvas & agents, Inbox
  and Settings, with Store shown only when permitted commerce tools are available.
  Put related pages in contextual category/page tabs; nested editors keep their
  parent section selected. Preserve existing URLs, permissions, personal visibility,
  dashboard pins and saved navigation order. Unknown extension groups remain
  discoverable under Settings.
- Keep the compact navigation usable in Arabic/RTL and English/LTR, on small
  screens and without browser storage. Contextual page links also work without
  JavaScript; dashboard pin buttons are available beside the page tabs.

### Agents rail and details

- Add an opposite-side rail for agent/model cards on the current user's own
  canvases. Open a compact drawer with Integrations, Instructions and Defaults
  tabs showing the real saved model/mode, effective instructions, card identity
  and output type. Links open the original canvas card for configuration/review.
- Keep card, key and model identities distinct. Exclude source context and
  credentials, reject foreign/revoked/expired agent keys and recheck current
  preparation/grants. Opening the panel never dispatches work. Configured does
  not mean online: external agents still need their clients, and Skills/MCP
  resource bundles are not assembled or verified by the drawer.
- Hide the entire agents surface in Simple CMS mode. Support RTL/mobile,
  keyboard tab navigation, modal focus containment/return and safe sidebar
  handoff. Discard late responses after closing/leaving, and preserve logical
  focus when refreshed cards change or disappear.

### Validation and upgrades

- Add bilingual browser and permission/ownership regressions, including dashboard
  pin/unpin, runtime content types, small-screen lazy previews, unavailable
  browser storage and delayed drawer responses. The combined interface passed
  27 focused Chromium checks and race tests before merge.
- Existing installations need a manual deployment to receive these UI changes;
  publishing this release does not upgrade a running site.

## [0.5.0] - 2026-10-19

### Installation and server operations

- Add guided Linux server setup using verified public release archives, a local
  non-root runtime image, persistent data and Caddy HTTPS. Validate domain/DNS,
  ports, proxy trust, certificates and application health before reporting success.
- Resolve the latest public stable release for new server installations and record
  its numeric version and immutable image identities. An explicit `--version`
  pins a release; `--resume` keeps the original manifest release without resolving
  latest, downloading, pulling or rebuilding. API errors never silently select an
  older release. Add a manually dispatchable isolated Linux acceptance workflow.
- Add an optional admin update page for a server-configured Coolify resource,
  with recent authentication, a verified backup, audited deployment requests
  and duplicate-request cooldown. Existing sites need a manual deployment before
  this page is available; no running customer site is upgraded automatically.
- Preserve sidebar scroll position across navigation/reloads with a safe fallback
  when browser storage is unavailable.

### Canvases and agent workflows

- Add workflow, grid and list views, collision-aware card arrangement, clearer
  compact card tools and separate connection ports. View-only changes preserve
  the saved graph; refresh the README with a three-step synthetic workflow story.
- Add one compact dashboard activity board combining the current owner's agent
  results with permission-scoped webhook delivery metadata. Exclude webhook URLs,
  credentials, payloads and raw errors; refresh does not run work again.
- Convert a reviewed text result into a new draft using current source, owner and
  permission checks. Publishing remains a separate action. Save private structural
  workflow templates without copying prompts, notes, outputs, credentials or runs.
- Show configured agent identity/model/mode alongside permission context. An
  external agent still requires its client to connect and execute; configuration
  is distinct from verified readiness.
- Add opt-in signed commands for individual agent/provider cards. Owner review,
  recent authentication and CSRF protect configuration; encrypted signing secrets
  appear once. The receiver accepts only the configured command, verifies HMAC and
  freshness, deduplicates deliveries and enqueues atomically within bounded rates.
  Grant/key/role/provider or relevant graph changes require fresh consent; disabled
  or stale rules cannot append results after an in-flight call. Accepted events
  are audited without prompts, payloads or secrets. External clients remain in
  `waiting_agent`; no automatic publishing or arbitrary shell/tools are added.

### Bundled themes

- Give the five bundled themes descriptive category names and distinct visual
  treatments. Replace standalone demo brands in the theme gallery and README
  previews with generic sample identities. Keep existing theme IDs, saved site
  titles, logos and identity settings compatible; custom palettes take precedence.

### Evidence and boundaries

- Publish reproducible GoRun/WordPress/MariaDB article-serving measurements with
  raw evidence, a validated summary and an executed notebook. Astro static output
  is a separate delivery reference. The measured GoRun source remains the recorded
  0.4.0-era checkout, not a benchmark of the new canvas UI.
- Keep Cloudflare Edge labelled in development: permission contracts are not a
  runnable Edge CMS or a deployable template. Combined Skills/MCP resource bundles
  remain a future design and are not presented as automatic agent provisioning.

## [0.4.0] - 2026-10-19

### Installation and documentation

- Add a copy-and-paste macOS/Linux installer with Intel/ARM detection, HTTPS
  release downloads, SHA-256 verification, atomic user-local installation and
  direct startup without Go, sudo or manual PATH edits. Preserve existing
  installations on failed verification or when an old release lacks `start`.
- Put the English quick start first and preserve a complete linked Arabic README.
  Include hands-on plugin and theme development tutorials.

### Workspace and foundations

- Add Simple CMS and Agents + Commerce workspace modes to tailor the admin UI.
- Add portable, site-scoped Edge manager capability contracts and regression tests;
  this is an authorization foundation, not a hosted Edge runtime.
- Clarify API key and webhook command help and scope errors.

### Automatic backup and safe recovery

- Add daily/weekly local scheduling choices, atomic policy saves, recorded verified
  success and storage usage, persistent failure/retention alerts and System Health checks.
- Fix relative/URI-character SQLite paths in read-only backup inspection.
- Verify local admin/CLI backups before success or pruning. Retention counts only
  freshly inspected pairs; corrupt/legacy/partial copies cannot displace good copies.
- Add `gorun backup-preview` with a disposable sanitized restore, fresh secret,
  fixed public-content module allowlist, no workers/extensions/integrations,
  loopback/Host checks and read-only browser isolation. Source backups and live data
  remain unchanged; final restore/cutover still uses a separate new directory.


### First-login setup and diagnostics

- Require the auto-generated administrator to replace the temporary password and
  choose email, site name and site/dashboard language before admin or authenticated
  API/MCP access. Save all fields atomically, rotate the browser session and revoke
  old sessions, keys and magic links; completed/existing configured accounts skip it.
- Add read-only `gorun doctor [--json]` with configuration, permissions, SQLite,
  migration drift, module activation, admin, theme and local port checks plus recovery
  advice; do not initialize a site, generate secrets or apply migrations.

### Operations

- Local load harness (`tools/loadtest`, `make loadtest`): boots a real SQLite
  `gorun serve`, seeds published posts, and reports p50/p95/p99 latency, error
  rate, throughput, and approximate server RSS/CPU under N concurrent readers
  (optional light write mix). Docs: [docs/LOADTEST.md](docs/LOADTEST.md). Not
  wired into CI (avoids flaky host-noisy gates).

### Local startup

- Add `gorun start` with SQLite migrations, bundled default-theme provisioning,
  atomic first-admin creation and a 256-bit password printed once. Print local
  and private IPv4 LAN preview URLs and open the local admin in a browser.
- Keep administration, accounts, API and writes on localhost; validate Host and
  peer addresses, ignore forwarded identity and discard LAN credentials.
  `--local-only` disables LAN; `--no-browser` supports headless use.
- Advertise/open the IPv4 loopback address to match the listener and avoid
  localhost resolving to an unrelated IPv6 listener on the same port.
- Add a durable `admin` login alias for newly bootstrapped first administrators,
  preserving email login and shared throttling. Existing users are untouched.


## [0.3.0] - 2026-10-19

Third tagged release: theme quality brief (#33–#37) and compact admin/default density
(#32) after v0.2.0.

### Changed

- Compact density (#32): tighter admin shell padding, gaps, and control heights plus denser
  default-theme layout/type tokens; other ship-with themes unchanged; 44px touch targets kept.

### Documentation

- `SECURITY.md` supported-versions table lists `0.3.x` and `0.2.x` (Arabic summary matches);
  `0.1.x` is no longer supported.

### Themes

- Starter content honesty (PR5 / #37): company starter omits testimonials (no invented
  quotes/clients); illustrative project blurbs stay labeled as concepts; regression
  tests lock theme lang (no em dash / lorem), starter copy honesty, and catalog home
  OG + indexable (never `robots: noindex`). Theme versions `1.5.0`.
- Performance (PR4 / #36): site identity and builder brand tokens ship as cached
  `/site/identity.css` and `/site/builder-identity.css` (hash `?v=`) instead of per-request
  inline `<style>`; default 500 page drops `style=` attributes; theme scripts carry CSP
  nonce; docs fonts trimmed to ≤4 weights; catalog themes `1.4.0`.
- A11y + RTL hardening (PR3 / #35): shared `a11y.css` (after tokens) across catalog themes with
  contrast-safe `--muted`, `:focus-visible` rings (light accent / dark `--focus-ring`), 44px tap
  targets (prose inline links excluded), visible skip links, `prefers-reduced-motion`, Arabic
  `letter-spacing: 0` + no mono on body/dates, mirrored go arrows. Headless §6 acceptance audit in
  Playwright (`theme-acceptance.spec.ts`: home + 3 inners @ 1440 & 390). Theme versions `1.3.0`.
- Page anatomy (PR2 / #34): shared `anatomy.css` via `parts/shell.html`, reusable hero /
  section-head / list-row / closing-band components, default header with filled CTA + 44px
  mobile `<details>`, facts `<dl>` from real content/product counts, hairline cards with CSS
  cover fallback, numbered archive rows, footer `aria-labelledby` columns, and reading rhythm
  (~18px / 1.9 / 760px) on inner templates. Catalog themes keep personality CSS; versions bump
  to 1.2.0.
- Shared base design tokens (#33): `themes/_base/tokens.css` (served as
  `default/assets/tokens.css`) load first in every catalog theme (`default`, `business`,
  `magazine`, `portfolio`, `docs`). Themes override personality tokens; default migrates off
  hard-coded `:root` hex/spacing.
- Default RTL ship-blockers: dates no longer force LTR on `<time>` (isolate + `<bdi>`), Arabic
  headings keep `letter-spacing: 0` (home + editorial shell), magazine RTL drops Latin-only
  Georgia fallthrough, `/shop` product grid uses real CSS columns (3 / 2 / 1).
- Shipped themes still use precompiled Tailwind only; the Play runtime part stays opt-in for
  custom children (no CDN).

## [0.2.0] - 2026-10-18

Second tagged release after the CMS hosting gap sequence, launch-in-core path, admin/theme
polish, and operator runbooks landed on `main` (#16–#30).

### Added

- Productized staging / promote-to-live for single-process SQLite: `gorun staging seed`
  and `gorun staging promote` wrap backup + confined restore into a new `--dest`
  (never merges into a live data dir), with operator next-steps. Runbook:
  `docs/STAGING.md`.
- Embedded launch overlay stylesheet at `/static/launch.css` (`web/launch/launch.css`),
  served by the binary so Coolify/Traefik file mounts for that path can be removed
  after upgrade (see `deploy/coolify.md`).
- Launch journey in core: `/start`, `/start/login`, `/start/verify` with site-title
  titles (em dash) distinct from staff `/admin/login`; embed `/static/launch-polish.js`
  (title/validation agent). Drop Traefik mounts for that script too.

### Changed

- Admin UI polish: light non-flat workspace atmosphere, clearer sidebar/topbar hierarchy,
  brand-first auth panels (login/setup/magic/reauth), shared empty-state treatment on
  high-traffic lists, and quieter flash/form focus rhythm — still Zad + green selection, RTL-safe.
- Public theme polish: `default` home is a full-bleed brand-first band (pill featured badge
  removed); shared `home-composition` intro is edge-to-edge; light focus/empty/hero polish on
  business, portfolio, docs, and magazine (personalities unchanged). Themekit doctor still green.

### Themes

- Shared catalog contract in `pkg/themekit` (`ValidateDir` / `ValidateCatalogRoot`): required
  templates (via inheritance), own `lang/en.json` + `lang/ar.json`, `rtl` + `identity` supports,
  screenshot, sections/identity/builderStyle head, token selector, no third-party script CDNs.
  Documented in `docs/THEMES.md` and `docs/THEME-CONTRACT.md`; covered by ship-with Go tests.
- `gorun theme doctor [slug] [--json] [--warnings]`: filesystem contract checks via the same
  `pkg/themekit` validators (no database). Soft `{{t}}` lang-key scans are opt-in warnings.
- Ship-with uplift: `business` and `portfolio` gain bilingual lang files; business/portfolio
  comments and portfolio contact forms no longer depend on Tailwind utilities; full-bleed home
  heroes for business, magazine, portfolio and docs (each keeps its existing personality); docs
  tokens move under `:where(html[data-theme="docs"])`. E2E theme project smokes
  magazine/portfolio/docs home.

### Added

- Custom roles UI and REST API: Settings → Roles (`/admin/roles`) and `/api/v1/roles`
  (`users.manage`) create bilingual packs with explicit permissions on the existing
  `roles` / `role_permissions` tables. System roles stay undeletable; Administrator `*`
  is locked; actors may only grant permissions they hold; UI permission changes and
  deletes require recent password confirmation.
- Optional Prometheus text scrape at `GET /metrics` when `GORUN_METRICS=true` (stdlib exposition:
  HTTP status-class counters, job gauges including dead/failed, backup last-success timestamp).
  Optional `GORUN_METRICS_TOKEN` Bearer; off by default. Operator guide: `docs/OBSERVABILITY.md`.
- Local backup schedule + retain-N: System → Backups settings (`backup.schedule_hours`,
  `backup.retain`) drive hourly cron `backup.schedule` (secrets still excluded; no remote upload).
  `backup.Prune` keeps the newest N complete local pairs; `gorun backup --retain N` for host
  cron / Coolify `docker exec`. Manual create and encrypted S3 upload unchanged.
- `gorun backup-restore --input <stamp>.manifest.json --dest <new-directory-path>` restores a local
  backup pair into a destination that must not already exist (inspect preflight; never merges into a
  live data dir).
- Operations → Backups → Inspect / restore: bilingual preflight and confined restore under
  `<data>/restores/<stamp>/`, gated by recent password confirmation and `system.backup`.
- Restores are staged in a hidden `.<name>.partial` sibling and renamed into place only after the
  database and archive checksums verify, so an interrupted restore never looks complete; a leftover
  partial directory is reported on the inspect page and blocks the next restore until removed (admin
  can discard it with the same permission and reauth gate as restore).
- Restored files are always `0600` and directories `0700`, whatever modes the archive records.
- The inspect page explains each preflight error and warning in English and Arabic (the code stays
  alongside for support).
- Page builder layout history: `builder_revisions` stores save/publish/reset/restore snapshots
  (default keep 25 via `builder.revisions_keep`). Admin lists history with preview and
  restore-to-draft (restore requires recent password confirmation). REST and MCP expose
  list/get/restore; MCP restore is sensitive. Public HTML is unchanged until publish.

### Documentation

- Upgrade / rollback runbook (`docs/UPGRADE.md`): tag → binary or GHCR/Coolify image → migrate on
  `serve` → smoke → rollback with prior artifact + pre-upgrade backup pair + original secret key.
  Cross-linked from install, production, troubleshooting, Coolify §8, and the docs index. System
  Health and `/api/v1/system/health` expose the binary build as `version` (read-only; compare to
  GitHub Releases — no in-app updater).
- Coolify / Docker HTTPS acceptance checklist (`deploy/coolify.md` §9): discover trusted-proxy CIDR,
  verify cookie `Secure`, default HSTS (`max-age=31536000`) and opt-ins, and probe `/healthz` +
  `/readyz` from outside the container — linked from `docs/PRODUCTION.md`, `docs/TROUBLESHOOTING.md`,
  `docs/GORUN-INSTALLATION.md`, and `docs/README.md`.
- Operator docs expansion: `docs/README.md` index; `docs/TROUBLESHOOTING.md`; install/upgrade from
  release tags (binary + GHCR) in `docs/GORUN-INSTALLATION.md`; HTTPS / proxy / HSTS and restore
  cutover in `docs/PRODUCTION.md`; Coolify restore + upgrade + HSTS in `deploy/coolify.md`; bilingual
  admin and first-site / theme-switch paths in `docs/ADMIN_WORKSPACE.md` and `docs/SITE_BUILDER.md`;
  MCP operator overview in `docs/MCP.md`; README documentation tables link the new index.
- `docs/GORUN-INSTALLATION.md` no longer describes an old MIT license or a "source-available" policy:
  it states `AGPL-3.0-only`, as LICENSE, NOTICE and README do, and points to the public repository and
  releases. CONTRIBUTING names the SPDX identifier.
- README: new screenshots (1440×900 at 2×, fictional demo content) under each pillar in both languages
  (content list, editor, agent keys, approvals, a canvas with an agent result, the page builder, and the
  default theme on desktop and mobile), a `docker run` example for the GHCR image, links to the v0.1.0
  release, and short notes on precompiled theme CSS, trusted proxies, HSTS, backups and the DCO check.

### Fixed

- Job workers no longer leave a job `running` when shutdown cancels the context while the job is being
  claimed: the claim itself is not cancellable, so a claimed job is always finished or requeued (it
  previously waited for stale-job recovery). This also fixes the flaky `TestStartRequeuesStaleRunningJobs`.
- Provider truthfulness: System Health no longer marks a stored Stripe secret key or webhook secret as
  `ok` (both are `warn` until checkout/delivery are verified elsewhere). Content Studio, AI writing, and
  connection admin copy state that save or list/discovery probes do not prove generation works.


## [0.1.0] - 2026-10-18

The first tagged release: a multi-arch image on `ghcr.io/zadstack/gorun` and binary archives for
linux and darwin (amd64, arm64) with checksums.

### Release

- `.github/workflows/release.yml` runs on `v*` tags: it builds and pushes `ghcr.io/zadstack/gorun`
  for linux/amd64 and linux/arm64 (tags `X.Y.Z`, `X.Y`, `latest`; `VERSION` from the tag; OCI labels
  for source and license), checks that `gorun version` in the image matches, builds the binary
  archives with `SHA256SUMS`, and creates the GitHub release from this file. Pull requests that change
  the Dockerfile or the workflow run the builds without publishing.
- `deploy/Dockerfile` cross-compiles on the build platform (`TARGETOS`/`TARGETARCH`) and carries OCI
  source and license labels.

### Media privacy

- New JPEG, PNG and WebP uploads are stored without camera metadata (GPS, device serials, names,
  XMP/IPTC, comments, JPEG trailers such as HDR gain maps). Stripping is lossless; ICC profiles and
  the JPEG EXIF Orientation are kept. Setting `media.strip_metadata` (default on) turns it off.
  Existing files are unchanged.
- Variants of rotated photos (EXIF orientation 2–8) are now generated upright, and the recorded
  width and height are the displayed ones.

### Fixed

- A process that runs job workers (`gorun serve`, `gorun mcp --jobs`, `gorun reindex` without
  `--no-jobs`) now holds an exclusive OS lock on `<data>/gorun.lock`; a second one on the same data
  directory refuses to start and names the holder. The lock is released on shutdown or if the
  process dies.
- Startup no longer requeues every running job. Workers refresh `locked_at` every 30 seconds, and only
  running jobs whose heartbeat is older than 2 minutes are requeued, at startup and on every scheduler
  tick, so jobs still executing elsewhere are never run twice.
- Forwarding headers from a peer outside `GORUN_TRUSTED_PROXIES` are logged as a warning (first
  occurrence, then at most hourly), since behind an unlisted proxy every visitor shares its address.
- A data directory whose path contains `?`, `#` or `%` opened the wrong database file and silently
  lost the WAL, foreign-key and busy-timeout pragmas; the SQLite `file:` URI is now percent-encoded
  (backups too).
- The checkout result page loads the embedded HTMX instead of an unpinned jsDelivr copy.
- WordPress migration render checks no longer disable the private-network block because of the
  admin-editable site base URL; they reach a private address only when it matches the configured
  `GORUN_BASE_URL` (or `GORUN_ALLOW_PRIVATE_NET` is set).
- `HEAD` requests to GET routes (`/admin/setup`, `/healthz`, …) answer like GET without a body instead
  of 405.
- An MCP approval decided with an API key now requires that key's owner to differ from the owner of
  the request; one admin with two keys can no longer approve their own calls. Single-admin sites can
  opt out with `GORUN_MCP_SAME_OWNER_APPROVAL=true` / `mcp_same_owner_approval`. Approving in the admin
  UI is unchanged.

### Changed

- **Default theme CSS is precompiled.** The default theme (and `docs`) links `themes/default/assets/tailwind.css`
  (12.4 KB, 3.3 KB gzipped) instead of loading the in-browser Tailwind compiler (407 KB, 127 KB gzipped)
  on every page. `make css` rebuilds it with the pinned, checksum-verified standalone CLI; CI fails when it is
  stale. Custom themes that need the runtime add `{{part "tailwind-runtime" .}}` to `parts/head-extra.html`.
- Text responses (HTML, CSS, JS, JSON, XML, SVG) are gzip-compressed when the client accepts it.
  Admin pages stay uncompressed (they carry the CSRF token; BREACH).
- Version-named vendor files and `?v=` asset URLs are served with
  `Cache-Control: public, max-age=31536000, immutable`.
- **Public CSP:** public pages no longer allow scripts from `cdn.tailwindcss.com`,
  `cdn.jsdelivr.net` or `unpkg.com`, nor `'unsafe-eval'`; the bundled themes need none of them. A custom
  theme that does can be allowed with `GORUN_CSP_SCRIPT_SRC` / `csp_script_src`. `/api/docs` allows only
  the pinned Scalar bundle, now with SRI. The admin keeps `'unsafe-eval'` for Alpine.
- CI runs staticcheck (`staticcheck.conf`); unused code it found was removed.
- **Local backups leave out `secret.key` and `gorun.toml` by default.** Keep them separately (a password
  manager or offline copy) and restore them next to the archive; `gorun backup create --include-secrets`
  restores the old behaviour for an archive you protect yourself. Admin and remote backups never include
  them.
- Downloading a backup from the admin requires confirming your password within the last 10 minutes
  (`/admin/reauth`); signing in counts. Migration `0009` adds `sessions.reauth_at`.
- **HSTS:** the header is now `max-age=31536000` without `includeSubDomains` by default.
  `GORUN_HSTS_INCLUDE_SUBDOMAINS=true` and `GORUN_HSTS_PRELOAD=true` (`hsts_include_subdomains`,
  `hsts_preload`) add the directives; preload requires includeSubDomains. Set the first to keep the
  previous header.
- GitHub Actions are pinned to commit SHAs, and Dependabot proposes weekly Go module, Actions and e2e
  npm updates.
- `deploy/docker-compose.yml` passes `VERSION` (or Coolify's `SOURCE_COMMIT`) to the image build.

### Documentation

- Outside contributions are accepted under the Developer Certificate of Origin: commits are signed off with
  `git commit -s`, checked by the `dco` workflow (bot commits skipped). There is no CLA.
- `deploy/docker-compose.yml` and `deploy/coolify.md` configure `GORUN_TRUSTED_PROXIES`.
- SECURITY.md and docs/PRODUCTION.md now state that no forwarding headers are trusted by default.

### First public release

- GoRun is published as open source under the GNU Affero General Public License v3.0 (see
  `LICENSE` and `NOTICE`).
- The command line lives in the importable package `pkg/cli`; `cmd/gorun` is a thin wrapper.
  A separate binary can add modules, commands, boot-order entries, error-inventory categories and
  a trusted site-policy directory through `cli.Option`s (see docs/ARCHITECTURE.md, "Building on
  the core"). Every core command and flag is unchanged.
- The trusted directory for `GORUN_SITE_POLICY` files defaults to `/var/lib/gorun-site-policies`;
  a downstream build can set another one with `cli.WithSitePolicyDirectory`.
- Hosting-platform add-ons, brand themes and the commands that served them (`tenant-init`,
  `addon-install`, `page-catalog`) are no longer part of the core.

[Unreleased]: https://github.com/zadstack/gorun/compare/v0.32.0...HEAD
[0.32.0]: https://github.com/zadstack/gorun/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/zadstack/gorun/compare/v0.30.0...v0.31.0
[0.30.0]: https://github.com/zadstack/gorun/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/zadstack/gorun/compare/v0.28.2...v0.29.0
[0.28.2]: https://github.com/zadstack/gorun/compare/v0.28.1...v0.28.2
[0.28.1]: https://github.com/zadstack/gorun/compare/v0.28.0...v0.28.1
[0.28.0]: https://github.com/zadstack/gorun/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/zadstack/gorun/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/zadstack/gorun/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/zadstack/gorun/compare/v0.24.1...v0.25.0
[0.24.1]: https://github.com/zadstack/gorun/compare/v0.24.0...v0.24.1
[0.24.0]: https://github.com/zadstack/gorun/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/zadstack/gorun/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/zadstack/gorun/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/zadstack/gorun/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/zadstack/gorun/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/zadstack/gorun/compare/v0.18.7...v0.19.0
[0.18.7]: https://github.com/zadstack/gorun/compare/v0.18.6...v0.18.7
[0.18.6]: https://github.com/zadstack/gorun/compare/v0.18.5...v0.18.6
[0.18.5]: https://github.com/zadstack/gorun/compare/v0.18.4...v0.18.5
[0.18.4]: https://github.com/zadstack/gorun/compare/v0.18.3...v0.18.4
[0.18.3]: https://github.com/zadstack/gorun/compare/v0.18.2...v0.18.3
[0.18.2]: https://github.com/zadstack/gorun/compare/v0.18.1...v0.18.2
[0.18.1]: https://github.com/zadstack/gorun/compare/v0.18.0...v0.18.1
[0.18.0]: https://github.com/zadstack/gorun/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/zadstack/gorun/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/zadstack/gorun/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/zadstack/gorun/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/zadstack/gorun/compare/v0.14.1...v0.15.0
[0.14.1]: https://github.com/zadstack/gorun/compare/v0.14.0...v0.14.1
[0.14.0]: https://github.com/zadstack/gorun/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/zadstack/gorun/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/zadstack/gorun/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/zadstack/gorun/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/zadstack/gorun/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/zadstack/gorun/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/zadstack/gorun/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/zadstack/gorun/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/zadstack/gorun/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/zadstack/gorun/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/zadstack/gorun/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/zadstack/gorun/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/zadstack/gorun/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/zadstack/gorun/releases/tag/v0.1.0
