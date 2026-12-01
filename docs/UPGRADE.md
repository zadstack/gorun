# GoRun: upgrade and rollback runbook

## Automatic upgrade

For an existing macOS or Linux release binary with an initialized site, run
the command from the installed executable with the same configuration as the
service. Replace the sample data directory with the site's actual directory.
`--data` overrides `GORUN_DATA`. Keep the original `GORUN_SECRET_KEY` and
`GORUN_THEMES` settings when you restart.

```sh
gorun upgrade --data /var/lib/gorun --dry-run
sudo systemctl stop gorun
gorun upgrade --data /var/lib/gorun
sudo systemctl start gorun
```

For a foreground server, stop it with Ctrl+C and rerun its original start
command after the upgrade. The command uses the latest stable GitHub release
by default. Use `--to vX.Y.Z` to pin a version or deliberately downgrade
after checking compatibility. A dry run downloads and verifies the release
archive to list the themes directory and the bundled slugs it would refresh,
without writing files.

GoRun verifies the archive against its published SHA-256 checksum, creates
and verifies a normal `gorun backup`, prints its stamp, and atomically replaces
the executable. It leaves the prior executable and its metadata beside it as
`gorun.previous` and `gorun.previous.json`. The command needs permission to
write there and to back up the site. Use the service's working directory or
set `GORUN_THEMES` to its themes directory. Before replacing the executable,
GoRun refreshes installed bundled themes and saves their prior trees under
`<themes>/.previous/`. It installs `default` if the archive ships it and it
is missing. Other local themes and admin template overrides are preserved.
The themes directory and its parent need to be writable. If staging is blocked,
follow the [manual runbook](#2-upgrade--release-binary) or use `--binary-only`.
That flag warns which installed bundled themes it skips. Their older templates
may be incompatible with the new executable's stylesheet.

`--yes` allows replacement even if the data lock is held. The running process
still uses the old executable until you stop and start it. Prefer a stopped
service so writes are quiescent during the backup and the theme swap. After restarting, run the
[smoke checks](#4-smoke-after-upgrade).

Stop GoRun and run `gorun rollback` to restore the previous executable and
the bundled themes saved for that upgrade. Rollback removes `default` if
the upgrade installed it for the first time.
The command prints a `backup-restore` command for the recorded stamp with a
separate destination. SQLite migrations stay applied and may be irreversible.
Check the older binary's compatibility with the current data before restarting,
and follow [the recovery procedure](#6-rollback) if a restore is needed. Use
the manual runbook if the installed release predates these commands or the
new binary cannot run.

For image installs, follow [Docker / GHCR and Coolify](#3-upgrade--docker--ghcr-and-coolify).

## Manual upgrade runbook

Operator checklist for moving a live site from one **release tag** to another.
Operators replace the binary or container image, keep the same data directory
and secret key, let migrations run, and smoke-test. The optional in-app staged
update ([§7](#7-staged-updates-in-app)) records the same steps as independent
phases — compatibility, release verification, backup, activation, health and
links, acceptance — and never reports a queued deployment as a completed update.

If activation fails, prefer a **compatible previous artifact on the current
data**. Restoring a pre-upgrade backup is a separate disaster-recovery decision
that can lose newer writes. Never automatically replace current data with an old
snapshot. Preserve the current database, media, settings, themes and secret key
before any recovery cutover; see [§6](#6-rollback).

Short summaries also live in [GORUN-INSTALLATION.md](GORUN-INSTALLATION.md),
[PRODUCTION.md](PRODUCTION.md), and [deploy/coolify.md](../deploy/coolify.md).
A dress rehearsal on a restored copy is the same confined-restore path as
staging; for an ongoing staging site + promote-to-live cutover see
[STAGING.md](STAGING.md). Problems: [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
Schema rules: [ARCHITECTURE.md](ARCHITECTURE.md#migrations-must-be-additive).

---

## 0. Rules that do not bend

| Rule | Why |
| --- | --- |
| **One process per data dir** | Exclusive lock on `<data>/gorun.lock`. Stop then start; never overlap two containers on one volume. |
| **Migrations are forward-only** | New `serve` / `gorun migrate` applies additive SQL. Rolling back the binary alone does **not** undo schema. |
| **Runtime rollback preserves current data** | Use the prior artifact only after checking schema, feature and security compatibility. Keep the original key and current database, media, settings and themes. |
| **An old snapshot is not automatic rollback** | A pre-upgrade backup omits subsequent writes. Restore only into a separate directory; cutover requires an explicit recovery decision and reconciliation of newer data. |
| **Pin version tags in production** | Use `ghcr.io/zadstack/gorun:X.Y.Z` (or `X.Y`), not `latest` alone. |
| **Secrets stay outside default backups** | `gorun backup` omits `secret.key` / `gorun.toml` unless `--include-secrets`. Coolify env is the secret store for Docker. |

---

## 1. Before you touch production

1. Read the target section in [CHANGELOG.md](../CHANGELOG.md) and the
   [GitHub release](https://github.com/zadstack/gorun/releases) notes for
   `vX.Y.Z`.
2. Record what you run today:
   - Binary: `./gorun version` (or `docker exec <container> /app/gorun version`).
   - Admin: **Operations → System health** shows the same build string under
     **GoRun version** (and `/api/v1/system/health` → `version`).
   - Compare to the Releases page (or `gh release view`) — this check is
     read-only.
3. Take a **local backup pair** and copy it off the host:

```sh
# Binary / systemd host
gorun backup --data /var/lib/gorun

# Docker / Coolify (distroless image — no shell)
docker exec <container> /app/gorun backup
# then copy /data/backups/<stamp>.{db,tar.gz,manifest.json} off the volume
```

4. Confirm you still hold, separately from the archive:
   - `GORUN_SECRET_KEY` (or `secret.key`)
   - `gorun.toml` if you use one
   - Coolify / compose env (`GORUN_BASE_URL`, `GORUN_TRUSTED_PROXIES`, Stripe, S3, …)
5. Prefer a **dress rehearsal** on a restored copy (see §5) before the live cutover.
6. Keep the **previous** release archive or image tag reachable until smoke passes.
7. Review downgrade compatibility, including security behavior and theme support.
   A migration being additive is necessary, but does not prove that every prior
   binary is safe with the current data and enabled features.

---

## 2. Upgrade — release binary

```sh
# Example: 0.2.0 → 0.3.0 (replace versions and arch)
PREV=0.2.0
NEXT=0.3.0
ARCH=linux-amd64   # or linux-arm64, darwin-amd64, darwin-arm64

# 1) Backup (already done in §1) — note the stamp
ls /var/lib/gorun/backups/

# 2) Stop the service so gorun.lock is released
sudo systemctl stop gorun   # or your process manager

# 3) Fetch + verify the new archive
curl -fLO "https://github.com/zadstack/gorun/releases/download/v${NEXT}/gorun-${NEXT}-${ARCH}.tar.gz"
curl -fLO "https://github.com/zadstack/gorun/releases/download/v${NEXT}/SHA256SUMS-${NEXT}.txt"
sha256sum --ignore-missing -c "SHA256SUMS-${NEXT}.txt"
tar xzf "gorun-${NEXT}-${ARCH}.tar.gz"
# Keep the old extract dir (or the previous tarball) for rollback.

# 4) Start from the new extract dir (themes/ must resolve)
cd "gorun-${NEXT}-${ARCH}"
GORUN_ENV=prod \
GORUN_DATA=/var/lib/gorun \
GORUN_BASE_URL=https://cms.example.com \
GORUN_SECRET_KEY='…same as before…' \
./gorun serve
# Migrations apply on serve before HTTP opens.
# Optional explicit migrate (same env; --data alone does not load a service env file):
#   ./gorun migrate --data /var/lib/gorun
```

Then run the [smoke list](#4-smoke-after-upgrade).

---

## 3. Upgrade — Docker / GHCR and Coolify

### A. Plain Docker / Compose

```sh
# 1) Backup
docker exec <container> /app/gorun backup

# 2) Stop the old container (releases /data/gorun.lock)
docker stop <container>

# 3) Pull the pinned tag and start with the SAME volume and env
docker pull ghcr.io/zadstack/gorun:X.Y.Z
docker run -d --name gorun -p 8080:8080 -v gorun-data:/data \
  -e GORUN_BASE_URL=https://cms.example.com \
  -e GORUN_SECRET_KEY='…unchanged…' \
  -e GORUN_TRUSTED_PROXIES='…unchanged…' \
  ghcr.io/zadstack/gorun:X.Y.Z
```

Compose: bump the `image:` tag (or `VERSION` build arg), then
`docker compose … up -d` with a stop-then-start policy — do not run two
replicas on `gorun-data`.

### B. Coolify

1. Backup: `docker exec <container> /app/gorun backup`; confirm Coolify still
   holds `GORUN_SECRET_KEY`, `GORUN_BASE_URL`, `GORUN_TRUSTED_PROXIES`.
2. Set the image to `ghcr.io/zadstack/gorun:X.Y.Z` (Docker Image resource), or
   rebuild from a newer commit with **Include Source Commit in Build**.
3. Redeploy **stop then start** so the old container releases `/data/gorun.lock`.
4. Migrations run on boot. Continue with [§4](#4-smoke-after-upgrade).

Coolify overview and HTTPS acceptance:
[deploy/coolify.md](../deploy/coolify.md) (§8 upgrade summary, §9 HTTPS).

---

## 4. Smoke after upgrade

Run from a host that is **not** only the container network namespace when you
are behind Traefik/Coolify (same idea as the HTTPS acceptance checklist).

| Check | Command / UI | Expect |
| --- | --- | --- |
| Version | `gorun version` / `docker exec … /app/gorun version` | Target `X.Y.Z` (not stale `dev` unless you built from source without `VERSION`) |
| Liveness | `curl -fsS https://cms.example.com/healthz` | HTTP 200 |
| Readiness | `curl -fsS https://cms.example.com/readyz` | HTTP 200 |
| Metrics (if `GORUN_METRICS`) | `curl -fsS http://127.0.0.1:8080/metrics` (Bearer if token set) | HTTP 200, body has `gorun_jobs` — see [OBSERVABILITY.md](OBSERVABILITY.md) |
| In-container | `docker exec <c> /app/gorun healthcheck` | OK (necessary but not sufficient alone) |
| Admin | Sign in | Session works; cookies `Secure` if `BASE_URL` is `https://…` |
| System health | **Operations → System health** | GoRun version matches; schema check not unexpected `fail` |
| Schema ahead | `gorun info --data …` → `unknown_migrations` | Empty on the **new** binary after a successful upgrade |
| Content / media | Open a public page + one media URL | Renders; media loads |
| Optional | Contact form / Stripe test / AI probe | Only if those features are in use — configured ≠ delivered |

If any hard check fails, go to [§6 Rollback](#6-rollback).

`gorun version` identifies the artifact executed by that command. Confirm the
serving process through authenticated `/api/v1/system/health` → `version` (or the
System health page), especially after replacing a binary on disk. A current
runtime version, successful migrations and acceptance of optional features are
separate observations.
The additive `/api/v1/site/info` endpoint also reports the running build with
its source; `/api/v1/site/runtime` provides protected process details. See
[API.md](API.md#public-site-information-and-protected-runtime). Discovery requires
no configuration changes or data migration and preserves existing theme services.

---

## 5. Dress rehearsal (recommended)

Upgrade a **copy**, not the live volume:

```sh
# Inspect + restore offline to a new empty directory
gorun backup-inspect --input /var/lib/gorun/backups/<stamp>.manifest.json
gorun backup-restore --input /var/lib/gorun/backups/<stamp>.manifest.json \
  --dest /var/lib/gorun-upgrade-test
# Copy operator-held secret.key / gorun.toml (or set GORUN_SECRET_KEY)
# Run the NEW binary/image with --data /var/lib/gorun-upgrade-test
# Smoke on a private port / hostname, then discard the test dir
```

Admin path while live: **Operations → Backups → Inspect / restore** writes
`<data>/restores/<stamp>/` — move that directory **out** of the live data dir
before `serve --data` on it. Details: [PRODUCTION.md](PRODUCTION.md).

---

## 6. Rollback

Use this when the new tag fails smoke, will not boot, or must be withdrawn.
First stop or quiesce the failing process and preserve its current data, including
writes made since the pre-upgrade backup. Keep that current copy and the
pre-upgrade backup separately. Do not delete or overwrite either during diagnosis.

### A. Runtime rollback — preserve current data

Migrations already applied stay in the database. The repository's additive
migration policy supports running a compatible earlier binary against this
current database; it does not guarantee compatibility with every old release.
Check the release notes, schema inspection, feature changes, security behavior
and installed themes. Rehearse with the previous artifact against a **copy of
current data**, on a private endpoint with integrations and background side
effects disabled, before allowing it to serve live traffic.

If compatible, stop the new process and start the previous binary/image with the
**same current data directory and original secret key**, then run the smoke list.
Use stop-then-start for Docker/Coolify as well. Do not run down migrations or
restore an old database as part of this operation. If compatibility cannot be
established, keep the site in maintenance and repair forward or use the explicit
recovery procedure below.

An old binary may report `database has migrations unknown to this binary` /
System Health schema “ahead”. Inspect the unknown migrations; do not suppress
the warning as proof that the downgrade is safe. Security-sensitive migrations
that older binaries ignore are called out in release notes; see
[LOGIN-SECURITY.md](LOGIN-SECURITY.md) for an example.

### B. Disaster recovery — restore into a separate directory

Use a pre-upgrade snapshot only after explicitly deciding how to reconcile any
newer content, media, users, orders and settings, or accepting their loss. Verify
that current data has been preserved before switching traffic. A backup alone
does not capture writes made after its timestamp. These commands prepare a
separate recovery tree; they do not authorize automatic cutover.

Binary host:

```sh
sudo systemctl stop gorun

# Preserve the CURRENT data tree first; never restore into /var/lib/gorun.
gorun backup-restore --input /var/lib/gorun/backups/<pre-upgrade-stamp>.manifest.json \
  --dest /var/lib/gorun-rolled-back
# copy secret.key / gorun.toml (or set GORUN_SECRET_KEY)
# Inspect, rehearse, reconcile newer writes, and approve recovery cutover.
# Only then point the service at /var/lib/gorun-rolled-back and start
# the PREVIOUS release binary from its extract dir.
```

Docker / GHCR / Coolify:

1. Stop the new container and preserve the current volume.
2. Restore the pre-upgrade pair into a **new** directory or replacement volume
   (never merge into a half-migrated live dir). Example:

```sh
docker run --rm -v gorun-data:/data -v /var/lib/gorun-rolled-back:/restore \
  --entrypoint /app/gorun ghcr.io/zadstack/gorun:<PREV> \
  backup-restore --input /data/backups/<pre-upgrade-stamp>.manifest.json --dest /restore
```

3. Inspect and rehearse the restored tree, reconcile newer writes, and approve
   recovery cutover before starting `ghcr.io/zadstack/gorun:<PREV>` (or Coolify
   image pin) with the restored data and the **same** `GORUN_SECRET_KEY`.
4. Re-run the smoke list.

---

## 7. Staged updates (in-app)

**System → System updates** runs a persisted, phase-by-phase lifecycle instead
of a single deploy request. GoRun uses the official GitHub release index by default.
Checks run in the background; discovering a release never deploys it. Explicitly
set `GORUN_UPDATE_SOURCE_URL=` or `[update] source_url = ""` to disable release
checks and staged requests. The manual procedures above still apply.

### Configuration (server side only)

| Setting | Env / `gorun.toml` | Meaning |
| --- | --- | --- |
| Release source | `GORUN_UPDATE_SOURCE_URL` / `[update] source_url` | HTTPS JSON index; defaults to the official GoRun index below. An explicitly empty value disables checks and requests. Plain HTTP is allowed only on loopback. |
| Source token | `GORUN_UPDATE_SOURCE_TOKEN` / `source_token` | Optional bearer sent to the index. Never shown in pages or APIs. |
| Artifact selector | `GORUN_UPDATE_ARTIFACT` / `artifact` | Which artifact to activate (exact id or substring). For the default official index, native binaries select their OS/architecture; the published Docker image and configured Coolify resources select `ghcr.io/zadstack/gorun`. Custom indexes with multiple artifacts need an explicit selector. |
| Health links | `GORUN_UPDATE_HEALTH_LINKS` / `health_links` | Absolute public or media URLs that must answer 2xx on the new process before acceptance. |
| Downgrade | `GORUN_UPDATE_ALLOW_DOWNGRADE` / `allow_downgrade` | Lets compatibility pass for a lower target after you reviewed schema, feature and security constraints. Recorded on the operation. |
| Missing digest | `GORUN_UPDATE_ALLOW_MISSING_DIGEST` / `allow_missing_digest` | Accepts releases whose index publishes no `sha256:` digest. Off by default. |
| Activation timeout | `GORUN_UPDATE_ACTIVATION_TIMEOUT` / `activation_timeout` | How long activation may wait for the provider or operator (default `15m`). |
| Coolify adapter | `GORUN_UPDATE_COOLIFY_URL/TOKEN/RESOURCE` | Existing operator configuration. The resource must be a **Docker image** application: verification reads it (`GET /api/v1/applications/{uuid}`), activation pins `docker_registry_image_name/tag` to the verified artifact (`PATCH`), confirms the pin, then posts `/api/v1/deploy` and polls `/api/v1/deployments/{id}`. A resource that builds from a repository cannot be pinned and the update is **refused at verification**, before any backup. Otherwise the **manual** adapter is used. |

Release index format (publish it from CI or a local supervisor):

```json
{"latest":"0.15.0",
 "releases":[{"version":"0.15.0",
              "artifacts":[{"id":"ghcr.io/zadstack/gorun:0.15.0","digest":"sha256:…"},
                           {"id":"gorun-0.15.0-linux-amd64.tar.gz","digest":"sha256:…"}],
              "migrations":["content/0001_content.sql","…"],
              "themes":["default","business","portfolio","magazine","docs"]}]}
```

`migrations` (every migration the release knows) and `themes` (slugs it ships or supports)
are optional compatibility data. When present, the compatibility phase refuses a target that does
not know a migration already applied to this data, or that does not support the active theme.
When absent the phase records `release_data: unknown` instead of guessing.

**Official index.** Starting with the release after 0.17.0, every GitHub release publishes
`release-index.json` beside its archives. It lists the container image (with its pushed
manifest digest), the four binary archives (with the same digests as the `SHA256SUMS` file) and
every migration the release ships. It does not list themes, because a site may run its own theme,
so the theme check stays `unknown`. This is the default source. Explicit configuration, if needed:

```sh
GORUN_UPDATE_SOURCE_URL=https://github.com/zadstack/gorun/releases/latest/download/release-index.json
GORUN_UPDATE_ARTIFACT=ghcr.io/zadstack/gorun   # Coolify image pinning; or linux-amd64 for an archive
```

The `latest/download` address always names the newest stable release, so only that version can be
requested. To target a specific release, point the source at
`https://github.com/zadstack/gorun/releases/download/vX.Y.Z/release-index.json`. Releases up to
0.17.0 do not have the file. A custom build prints its own index with
`gorun release-index --artifact ID=sha256:DIGEST` (repeatable).

“Latest” is a background observation of this index (System Health → Background
observations, `GET /api/v1/system/update` → `latest`) with its observed time and
age. It is reported `unknown` when no source is configured, the running build is
not a release tag (`dev`, `git describe` output), or the observation is missing.

### Phases and evidence

| Phase | Passes when | Fails safely when |
| --- | --- | --- |
| Compatibility | Running build is a release tag; target is newer (or downgrade allowed); schema is not ahead of the binary; modules and active theme recorded. | Development build, same version, unreviewed downgrade, schema ahead. Nothing was touched. |
| Release verification | Trusted source resolves an immutable artifact id and `sha256:` digest; optional `expected_digest` matches. | Unknown version, missing digest, digest mismatch. No backup, no deployment. |
| Backup | Existing backup machinery writes and inspects a manifest (stamp recorded). | Disk or verification failure blocks activation. |
| Activation | Adapter accepted the request (`deployment_ref` recorded once, before polling) **and** the serving process reports the target identity. | Provider reports failure, timeout after acceptance, or “active” without the identity changing. |
| Health and links | New process reports the expected identity, `readyz`, no failing protected check, every configured link 2xx; migration state recorded. | Any failure → rollback decision. |
| Final acceptance | All of the above; `accepted_version` is written and the lease released. | — |

A queued or accepted deployment is **never** success. The old process stops
when the provider restarts it; on boot the new process reconciles: an activation
whose identity now serves passes on that evidence and the lifecycle continues
(health → acceptance) in the new process. Any other phase interrupted by a
restart is marked `interrupted` with a remediation; a new request is accepted
afterwards and first checks whether the provider still reports the earlier
deployment in progress (`409`).

**Manual adapter.** When no Coolify configuration exists, the activation phase
records `manual:<version>` and waits (up to the activation timeout) for you to
stop the process and start the verified artifact on the same data directory.
The new process confirms activation on boot. Follow §2/§3 for the swap itself. The page explains the three server-side settings for Coolify activation. Partial or invalid Coolify credentials block page and API update requests instead of silently starting a manual operation.

### Conflicts and ownership

One durable lease per data directory covers updates, rollbacks, scheduled and
manual backups and restores. A conflicting action is refused with the owning
operation (`409 operation_in_progress`, or the “busy” notice on the Backups
page). The runner renews the lease on a heartbeat; a runner that loses it stops
at once. The `gorun.lock` process lock is unchanged.

### Rollback semantics

If health fails after activation and the source can resolve the prior release,
the lifecycle re-activates that **prior artifact on the current data** — only
when activation applied no migration (`migration_state: unchanged`). If
migrations were applied, compatibility is uncertain: the operation ends
`rollback_failed`, the current data is kept, and you repair forward or recover
into a separate directory (§6 B). A database or media snapshot is never restored
automatically, and the backup taken in the Backup phase is retained for your
explicit recovery decision.

### Limits in this release

- The Coolify adapter only updates Docker image resources (pinned tag). Git-built
  resources are refused rather than deployed as a "version". Rollback re-pins the
  prior image resolved from the index.
- Compatibility uses the release index's `migrations`/`themes` when published;
  without them it can only refuse a database already ahead of the running binary
  and records `release_data: unknown`.
- No in-app downgrade of security-sensitive migrations; see §6 A.

## 8. Path cheat sheet

| Path | Artifact | Data | Lock | Docs |
| --- | --- | --- | --- | --- |
| Release binary | `gorun-X.Y.Z-<os>-<arch>.tar.gz` + `SHA256SUMS` | `GORUN_DATA` host path | stop service | §2 |
| GHCR / Docker | `ghcr.io/zadstack/gorun:X.Y.Z` | named volume `/data` | `docker stop` then run | §3.A |
| Coolify | image pin or rebuild | `gorun-data` → `/data` | stop-then-start redeploy | §3.B · [coolify.md](../deploy/coolify.md) |
| Compose | `deploy/docker-compose.yml` | `gorun-data` | no overlapping replicas | [compose](../deploy/docker-compose.yml) |

Related: [STORAGE.md](STORAGE.md) (backup schedule / retain-N),
[PRODUCTION.md](PRODUCTION.md) (HTTPS, restore cutover),
[STAGING.md](STAGING.md) (staging site + promote-to-live),
[TROUBLESHOOTING.md](TROUBLESHOOTING.md#upgrade-from-a-release-tag).

---

## 0.32 upgrade notes

GoRun 0.32 uses the existing database schema and environment settings. Upgrade
from 0.31.x using the binary or container procedure above. Open Website and
Integrations from the admin sidebar after upgrading. Integration indicators show
saved test results. Opening the page or refreshing its status reads those
results without contacting a provider.

## 0.31 upgrade notes

GoRun 0.31 uses the existing database schema and configuration. Upgrade from
0.30.x using the binary or container procedure above. Saved navigation
preferences, connections and credentials are retained. The sidebar now links
directly to Operations, with Settings at the bottom. Open Operations and a
saved connection to verify the new navigation and check history after upgrading.

## 0.30 upgrade notes

GoRun 0.30 requires no database migrations or new environment variables.
The release bundles the updated SQLite driver. Upgrade from 0.29.x using the normal binary or container
procedure above. Existing settings and credentials are reused. After upgrading,
open the admin dashboard and the Integrations workspace to verify navigation and
saved connection statuses. Select **Save and test** only when you intend to run
a provider test with the saved settings.

## 0.29 upgrade notes

From 0.28.x. No migrations, no new environment variables and no new Go dependencies.

**How to upgrade.** Release binaries: `gorun upgrade --data <data> --dry-run`, stop the service, `gorun upgrade --data <data>`, start it again ([Automatic upgrade](#automatic-upgrade)). Images and Coolify: pin `ghcr.io/zadstack/gorun:0.29.0` and redeploy.

**What changes.** `metricool` joins the services ([SERVICES.md](SERVICES.md#metricool)) over the existing `metricool.config` setting, which gains an optional `tracker_hash`; with one set, public theme pages carry the Metricool tracker and allow `https://tracker.metricool.com` in their CSP. `gorun service run backups` (MCP `run_service`, `POST /api/v1/site/services/{name}/run`) takes a backup now, and `gorun service test storage` does a real put, read and delete round trip. Service tests are recorded as `last_test` under `services.last_test.<name>`. A key that uses `run_service` or the run operation needs the `system.backup` scope.

**Rollback to 0.28.x** is possible on the same data. The Metricool tracker stops showing (0.28 ignores `tracker_hash`, and an admin save of Settings → Metricool on 0.28 drops it), the `services.last_test.*` keys stay unused, and `run`, the storage round trip and the `metricool` service are gone.

## 0.28 upgrade notes

From 0.27.x. No migrations, no new environment variables and no new Go dependencies.

**How to upgrade.** Release binaries: `gorun upgrade --data <data> --dry-run`, stop the service, `gorun upgrade --data <data>`, start it again ([Automatic upgrade](#automatic-upgrade)). Images and Coolify: pin `ghcr.io/zadstack/gorun:0.28.0` and redeploy.

**What changes.** Two new core modules, `chat` and `services`, boot with the site ([SERVICES.md](SERVICES.md)): `gorun service`, the MCP toolset `services`, `/api/v1/site/services`, the one-time secret link, and the Chatwoot widget as a typed service. They read and write the settings that already exist (`mail.*`, storage destinations, `analytics.*`, `backup.*`) plus new `chat.*` keys; nothing is moved. `gorun mail set` now changes only the fields given and audits `service.update`.

**Rollback to 0.27.x** is possible on the same data. A chat widget configured on 0.28 stops showing (0.27 has no `chat` module; its `chat.*` keys stay unused), and the services CLI, MCP tools, REST operations and secret links are gone.

## 0.27 upgrade notes

From 0.26.x. No migrations, no new environment variables and no new Go dependencies.

**How to upgrade.** Release binaries: `gorun upgrade --data <data> --dry-run`, stop the service, `gorun upgrade --data <data>`, start it again ([Automatic upgrade](#automatic-upgrade)). Images and Coolify: pin `ghcr.io/zadstack/gorun:0.27.0` and redeploy.

**What changes.** `gorun mail set` stores Settings → Mail from the shell, the secret from stdin only ([MAIL-OPERATIONS.md](MAIL-OPERATIONS.md#configure-mail-from-the-shell)). Settings → Mail validation moved into `admin.MailConfig`, unchanged in behaviour.

**Rollback to 0.26.x** is possible on the same data; mail stored with `gorun mail set` keeps working, only the command is gone.

## 0.26 upgrade notes

From 0.25.x. No migrations, no new environment variables and no new Go dependencies.

**How to upgrade.** Release binaries: `gorun upgrade --data <data> --dry-run`, stop the service, `gorun upgrade --data <data>`, start it again ([Automatic upgrade](#automatic-upgrade)). Images and Coolify: pin `ghcr.io/zadstack/gorun:0.26.0` and redeploy.

**What changes.** `gorun info` adds a `mail` object (provider, SMTP host, sender, `configured`, `secret_set`; never a secret). Nothing else changes.

**Rollback to 0.25.x** is possible on the same data; `gorun info` then prints no `mail` object.

## 0.25 upgrade notes

From 0.24.x. No new environment variables and no new Go dependencies.

**How to upgrade.** Release binaries: `gorun upgrade --data <data> --dry-run`, stop the service, `gorun upgrade --data <data>`, start it again ([Automatic upgrade](#automatic-upgrade)). Images: the [Docker / GHCR and Coolify](#3-upgrade--docker--ghcr-and-coolify) runbook. From 0.23.x, apply the 0.24 notes below first.

**Migration.** One forward-only, additive migration runs on the first start:

| Migration | Does |
| --- | --- |
| `auth/0015_studio_role` | seeds the **Studio editor** role (`studio`) with `content.view`, `content.edit_text` and `content.publish_text` |

Existing roles and users are unchanged.

**Rollback to 0.24.x** is possible on the same data (`gorun rollback` for release binaries). 0.24 does not know the two new permissions, so users with the `studio` role cannot edit or publish anything while it runs, and the admin bar has no edit-in-place. As before, the in-app updater cannot roll back automatically once a migration has run (see [Rollback semantics](#rollback-semantics)).


From 0.23.x. No migrations, no new environment variables and no new Go dependencies. Rolling back to 0.23.x on the same data is possible.

**How to upgrade.** 0.23.x has no `gorun upgrade` command, so this upgrade follows the [manual runbook](#manual-upgrade-runbook) (or the image runbook for Docker and Coolify). From 0.24.0 on, release binaries can use [`gorun upgrade`](#automatic-upgrade).

**Custom themes.** The shared store and account templates (`shop`, `product`, `cart`, `checkout`, `account`, `form-result` and the order-status fragment) now use Basecoat's `.btn`, `.alert`, `.table`, `.field`, `.card`, `.badge` and `.empty` inside `.gp-core`. They no longer emit `zad-button`, `zad-button-outline`, `zad-error`, `zad-notice`, `zad-cart-table` or `zad-table-scroll`. Custom CSS that restyled those classes should target the new ones under the theme's own scope, for example `html[data-theme="x"] .gp-core .btn`. The catalog themes also moved their text sizes to the shared [type scale](THEME-CONTRACT.md#type-scale), so headings change size slightly on phones and wide screens.

**Caching.** Signed-in staff see an admin bar on public pages; those responses are `Cache-Control: private, no-store`. Anonymous responses are unchanged.

## 0.23 upgrade notes

From 0.22.x. No new environment variables.

**Migrations.** Two forward-only, additive migrations run on the first start:

| Migration | Adds |
| --- | --- |
| `admin/0013_notification_delivery` | tables `notification_prefs`, `notification_deliveries`, `notification_telegram_codes` |
| `auth/0014_passkeys` | tables `webauthn_users`, `user_passkeys`, `webauthn_challenges` |

**New Go dependencies** (pinned in `go.mod`, `govulncheck` clean): `github.com/go-webauthn/webauthn` and its modules, and `rsc.io/qr`. `github.com/google/go-tpm` is Apache-2.0 and listed in `NOTICE`.

**Configuration.** Passkeys and Telegram delivery need `GORUN_BASE_URL` on `https://` (passkeys also accept `http://localhost`). Passkeys are bound to that host: changing the domain later makes existing passkeys unusable (they stay listed and are marked as made for another address). Telegram also needs its webhook registered once from **Integrations → Notifications**. Email delivery needs mail configured. Nothing is sent until a user turns a channel on.

**Rollback to 0.22.x** is possible on the same data (it ignores the new tables). While 0.22 runs, email and Telegram delivery stop and **users whose only second factor is a passkey sign in with the password alone**; after rolling forward again, sign out the sessions created in that window. As in 0.22, the in-app updater cannot roll back automatically once migrations have run (see [Rollback semantics](#rollback-semantics)).

## 0.22 upgrade notes

From 0.21.x. No new environment variables and no new Go dependencies.

**Migrations.** Six forward-only migrations run on the first start (five additive, one table rebuild):

| Migration | Adds |
| --- | --- |
| `admin/0012_notifications_read` | table `notifications_read` (per-user read marks of notifications) |
| `auth/0012_two_factor` | tables `user_totp`, `user_recovery_codes`, `login_challenges` |
| `auth/0013_session_last_seen` | column `sessions.last_seen_at` (default `''`) |
| `content/0010_autosaves` | table `content_autosaves` |
| `content/0011_preview_links` | table `content_preview_links` |
| `content/0012_autosaves_user_fk` | rebuilds `content_autosaves` with `user_id REFERENCES users (id) ON DELETE CASCADE` (same name, columns and index; one transaction). Autosaves of users deleted earlier are dropped. Allowlisted in `internal/db/migration_allowlist.txt` |

**Rolling back to 0.21.x** on the current data works ([§6 A](#a-runtime-rollback--preserve-current-data)):
0.21 logs `database has migrations unknown to this binary`, shows the schema as ahead and ignores the new
tables and column. While 0.21 runs:

- **Two-factor sign-in is not enforced**: enrolled users sign in with the password only, and role enforcement
  is off. Treat sessions created during that window as single-factor. After rolling forward to 0.22 again,
  sign them out: each affected user uses **My account → Sign out other devices** (or
  `gorun user password --email …`, which ends all of that user's sessions); to end every session at once,
  stop the server and delete the rows of the `sessions` table in `<data>/gorun.db`, then start it again.
- Autosaves, preview links and notification read marks are kept but unused; `/preview/{token}` links answer
  404 until 0.22 runs again.

**In-app updater.** Because migrations run on activation, a failed 0.22 health check cannot be rolled back
automatically: the operation ends `rollback_failed` and keeps the current data. Repair forward or roll back by
hand as above ([Rollback semantics](#rollback-semantics)).

**MCP clients.** Renamed tools (`list_canvas_pending_runs`, `get_canvas_context`, `get_canvas_source`,
`request_canvas_run`, `append_canvas_result`, `list_channels`, `read_channel_messages`,
`post_channel_message`, `preview_migration`) keep their old names (`canvases.*`, `channels_*`,
`run_migration_preview`) as hidden aliases, so existing clients keep working. A client that switches to the
new names breaks if you roll back to 0.21.x, which knows only the old ones; keep the old names until 0.22 is
settled. `preview_migration` is no longer annotated read-only (it records its preview plan), so clients that
auto-approve read-only tools may now ask for confirmation.

**Behaviour changes to check in integrations.**

- `DELETE /api/v1/keys/{id}` answers `403 not_key_owner` when the caller is neither the key's owner nor an
  administrator (previously any holder of `api_keys.manage` could revoke).
- `POST /admin/content/{type}/bulk` refuses an unknown `action` with an error instead of trashing the selection.
- Two-factor enforcement is off by default (no role selected on **Login security**). API keys and MCP agent
  keys never ask for a code. When a role requires it, its members' session API calls answer
  `403 two_factor_enrolment_required` until they enrol. Recovery when nobody can sign in:
  [LOGIN-SECURITY.md → Lockout recovery](LOGIN-SECURITY.md#lockout-recovery).

---

## العربية — ملخص سريع

لتثبيت الملف التنفيذي، عاين الخطوات باستخدام `gorun upgrade --dry-run --data <data>`،
ثم أوقف الخدمة وشغّل `gorun upgrade --data <data>` بنفس إعداداتها. يتحقق الأمر
من بصمة الإصدار، وينشئ نسخة احتياطية ويطبع طابعها، ويحفظ الملف التنفيذي السابق.
تعرض المعاينة مجلد القوالب وأسماء القوالب المرفقة التي ستُحدّث. يحدّث الأمر
القوالب المرفقة المثبّتة ويحفظ نسخها السابقة في `<themes>/.previous/`، ويثبّت
`default` إذا كان مرفقًا ومفقودًا. تبقى القوالب المحلية الأخرى وتعديلات القوالب
من لوحة الإدارة محفوظة. إذا تعذّرت الكتابة في مجلد القوالب أو المجلد الأب،
فاتبع [الخطوات اليدوية](#2-upgrade--release-binary) أو استخدم `--binary-only`
مع الانتباه إلى تحذير القوالب التي ستبقى على إصدارها السابق.
أعد تشغيل الخدمة وافحص الموقع. بعد إيقاف الخدمة، يعيد `gorun rollback` الملف
التنفيذي والقوالب المحفوظة، ويزيل `default` إذا ثبّتته الترقية لأول مرة،
ويطبع أمر الاستعادة لمجلد منفصل. تبقى ترحيلات SQLite مطبّقة وقد يتعذر عكسها. لتثبيت الصور، اتبع [خطوات Docker وCoolify](#3-upgrade--docker--ghcr-and-coolify).

يفحص GoRun الإصدارات الرسمية في الخلفية افتراضيًا، ولا ينشرها تلقائيًا. طلب
التحديث المرحلي في الأدمن يتحقق من الإصدار وينشئ نسخة احتياطية موثّقة، ثم يطلب
التفعيل عبر المحوّل المهيأ. اعتماد الإصدار يتطلب نجاح فحوص العملية الجديدة؛
قبول طلب Coolify وحده لا يعني نجاح التحديث.
الترقية = نسخة احتياطية ← إيقاف العملية (قفل `gorun.lock`) ← ثنائي أو صورة الوسم
الجديد على **نفس** مجلد البيانات والمفتاح ← migrations عند `serve` ← فحص الصحة
ودخول الأدمن. التراجع عن التشغيل يستخدم إصدارًا سابقًا متوافقًا مع **البيانات
الحالية** بعد فحص التوافق. استعادة نسخة قديمة إجراء تعافٍ منفصل قد يفقد البيانات
الأحدث؛ احتفظ بالبيانات الحالية، واستعد إلى مجلد منفصل، ولا تنفّذ التحويل قبل
تسوية الكتابات الجديدة أو قبول فقدانها صراحةً. التفاصيل أعلاه؛ Coolify في
[deploy/coolify.md](../deploy/coolify.md).
