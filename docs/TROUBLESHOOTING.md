# Troubleshooting / استكشاف الأعطال

Short fixes for common self-host failures. For full procedures see [installation](GORUN-INSTALLATION.md), [production](PRODUCTION.md), and [Coolify](../deploy/coolify.md).

إصلاحات مختصرة لأعطال الاستضافة الشائعة. للإجراءات الكاملة راجع [التثبيت](GORUN-INSTALLATION.md) و[الإنتاج](PRODUCTION.md) و[Coolify](../deploy/coolify.md).

## Start with `gorun doctor` / ابدأ بـ `gorun doctor`

Run it as the GoRun service account, with the same working directory and
environment as `gorun serve`. Use `--data` to select the installation when needed.

```sh
gorun doctor --data ./data
gorun doctor --data ./data --support
gorun doctor --data ./data --json
```

The report gives one line per check with an ID, status and a fix for each warning
or failure. Exit code is 1 for any `fail` status and 0 otherwise. JSON contains
a boolean `ok` and a `checks` array. Each check contains `id`, `status` and
`message`, plus `action` when available. Statuses are `ok`, `warn` and `fail`.
`--support` adds OS and architecture to the version and checks, and also works
with `--json`. Reports omit configured URLs, paths, emails and credentials.

The checks leave the installation unchanged and can run while GoRun is active.
A held lock is a warning. Backup freshness checks complete local file sets
without verifying their contents. Proxy and HTTPS checks use configuration only.
Opt in to a network request to the configured release index with `--check-updates`.

شغّل الأمر بحساب خدمة GoRun ومن مجلد العمل وبيئة التشغيل نفسها التي تستخدمها
مع `gorun serve`. حدّد مجلد البيانات عند الحاجة باستخدام `--data`. يعرض التقرير
معرّف كل فحص وحالته وخطوة الإصلاح عند التحذير أو الفشل. استخدم `--support`
لإضافة نظام التشغيل والمعمارية إلى تقرير قابل للمشاركة دون مسارات أو بيانات
اعتماد، و`--json` للحصول على مصفوفة JSON. رمز الخروج 1 عند وجود أي `FAIL`
وإلا فهو 0. الأمر يفحص التثبيت دون تغييره، ويتصل بفهرس الإصدارات فقط عند طلب
`--check-updates`.

## Boot and process

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `data directory is in use by another GoRun process` | Second `serve` / `mcp --jobs` / `reindex` on the same `GORUN_DATA` | Stop the holder named in the message. On Docker/Coolify: stop-then-start (no overlapping replicas). Do not delete `gorun.lock` while a process is alive; the OS releases it on exit. |
| Prod refuses to start: empty or loopback `GORUN_BASE_URL` | `GORUN_ENV=prod` requires a public base URL | Set `GORUN_BASE_URL=https://your-site.example` (no trailing slash). On a container platform the value comes from the service domain: attach the public domain to the `gorun` service, then restart. `GORUN_TRIAL=1` is a disposable dev-mode site (it ignores proxy headers) and is not a production setup. |
| Platform suggests `GORUN_TRIAL` because the container exited at boot | The platform read the trial hint in the startup error, but the real cause is the missing public base URL | Read the container log: `GORUN_BASE_URL is required in prod`. Set the public URL (domain attached, or the variable set) and redeploy. `gorun doctor` reports the same fix under `public_base_url`. |
| Prod refuses: missing / invalid `GORUN_SECRET_KEY` | Key must decode to 32 bytes (Base64) | `openssl rand -base64 32`. Keep the same value forever for that data dir. |
| `gorun start`: `port 8080 is already in use` | GoRun (or another program) already listens on that port | Open the printed admin URL if GoRun is running; otherwise `gorun start --addr :8081` (or `--addr :0`). |
| Lost the one-time `admin` password | It is printed once and only its hash is stored | `gorun user password --data <data dir> --email <your email> --password-stdin`. Never delete the database to recover a password. |
| `/admin/setup` asks for a token you never set | `gorun serve` generated one because `GORUN_SETUP_TOKEN` is unset | Find `First-run setup token` in the server logs, for example `docker logs gorun`. It changes on each restart until the first admin exists, then setup is closed. |
| Encrypted settings unreadable after restore / redeploy | New secret key | Restore the **original** `GORUN_SECRET_KEY` / `secret.key`. Generating a new key does not decrypt old rows. |

## HTTPS, proxy, HSTS

Operator acceptance recipe (CIDR, cookie Secure, HSTS, outside health):
[deploy/coolify.md §9](../deploy/coolify.md#9-https-acceptance-checklist).

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Every login attempt hits the shared IP limit; audit shows `10.x` / `172.x` | Empty `GORUN_TRUSTED_PROXIES` behind Traefik/Caddy/nginx/Coolify | Set the proxy IP or Docker network only. Verify with **AI Agents → Audit** (your public IP). Never `0.0.0.0/0`. Details: [LOGIN-SECURITY.md](LOGIN-SECURITY.md). |
| Log: `forwarding headers from an untrusted peer` | Proxy not listed (or wrong CIDR) | Inspect the shared Docker network / Traefik IP; set `GORUN_TRUSTED_PROXIES`; redeploy stop-then-start. |
| No `Strict-Transport-Security` on `curl -sSI https://…/healthz` | Peer not trusted, so `X-Forwarded-Proto` is ignored | Fix §A in the Coolify checklist. Cookies may still be `Secure` via `GORUN_BASE_URL=https://…` — that alone does not prove HSTS/IP trust. |
| Mixed content / wrong scheme cookies | Proxy not sending `X-Forwarded-Proto`, or peer not trusted, and `GORUN_BASE_URL` is still `http://…` | Public `GORUN_BASE_URL=https://…`; fix Traefik/Caddy headers; list the proxy in `GORUN_TRUSTED_PROXIES`. |
| `includeSubDomains` breaks a subdomain | Opt-in HSTS covers every subdomain of the host | Leave `GORUN_HSTS_INCLUDE_SUBDOMAINS` unset until every subdomain serves HTTPS. Preload (`GORUN_HSTS_PRELOAD`) requires that flag and is hard to undo. |
| Health green but site unreachable publicly | In-container `gorun healthcheck` only probes localhost | Probe `https://<public-host>/healthz` and `/readyz` from outside. Check Coolify/Traefik domain, TLS cert, and that port `8080` is only exposed to the proxy. |
| `/metrics` returns 404 | `GORUN_METRICS` unset / false | Opt in with `GORUN_METRICS=true`. See [OBSERVABILITY.md](OBSERVABILITY.md). |
| `/metrics` returns 401 | `GORUN_METRICS_TOKEN` set; scrape missing Bearer | Send `Authorization: Bearer …` or `X-Metrics-Token`. |

## Themes and first site

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Public site looks unstyled / missing templates | Binary run without adjacent `themes/`, or wrong `GORUN_THEMES` | Run from the release extract directory, or set `GORUN_THEMES` to an absolute path. Docker images embed themes. |
| Upload rejected: iPhone photo (`.HEIC`) | HEIC is not an accepted type | Share or export the photo as JPEG, then upload it. The library lists the accepted types under the drop zone. |
| Publish refused: "Add a title before publishing" | Untitled items would get an id-like address and an unnamed menu entry | Type a title; drafts may stay untitled. |
| Theme switch did not create starter pages | Activating a theme only changes rendering | Use **Appearance → Build your site** for drafts, then **Publish and activate**. See [SITE_BUILDER.md](SITE_BUILDER.md). |
| Boot stops on theme migration conflict | Override path exists in both old and new theme with different content | Resolve the conflicting override under `<data>/overrides/` (or keep the legacy theme installed) before upgrading. |

## Backup and restore

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Inspect succeeds with `local_ok` | Local checksums/integrity passed | Cutover checklist (secrets, themes, stopped writes, remote) is expected — not a local failure. |
| Inspect shows `review_required` | Site-specific warnings (e.g. external media) | Read the bilingual warning codes; fix or accept before live cutover. Restore-to-new-dir remains allowed. |
| Leftover `.<stamp>.partial` under `restores/` | Interrupted admin restore | Delete the partial directory, then retry. It blocks the next restore until removed. |
| Restored site cannot decrypt settings | Secrets were outside the archive | Copy operator-held `secret.key` / set original `GORUN_SECRET_KEY` and `gorun.toml` into the restore dir. Default backups omit them unless `gorun backup --include-secrets`. |
| Tried to point `--data` at `<data>/restores/<stamp>/` while live | Restore dir is inside the live volume | Move it **out** of the live data directory, stop the old process, then `serve --data` the moved copy. |
| Wanted staging / promote without a second data dir | Single-process SQLite | Staging is a second `--data` + process; promote restores to a **new** dest then cutover. See [STAGING.md](STAGING.md) (`gorun staging seed\|promote`). |
| `staging … --dest` fails: destination must not exist | Promote never overwrites live | Choose a new path (e.g. `/var/lib/gorun-new`), stop live, then point `--data` at it. |
| In-app schedule never creates backups | Disabled schedule, or process without job workers | Choose Daily or Weekly on **System → Backups**, or use host cron: `gorun backup --retain N` / `docker exec … /app/gorun backup --retain N`. Schedule does not upload to S3. |
| Local backups disappeared unexpectedly | Retain-N after schedule or CLI `--retain` | Raise retain, or set retain to `0` (no prune). Manual **Back up now** does not prune. |

## MCP and agents

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Agent key gets `403 agent_key_not_allowed` on `/api` | AI agent keys are MCP-only | Use MCP (`/mcp` or `gorun mcp`). Issue a separate REST key for `/api/v1`. |
| Sensitive tool returns an approval id and waits | Default human-in-the-loop | Approve or deny under **AI Agents → Approvals**. Agent polls `check_approval`. |
| Agent client cannot connect, or sees no tools | Wrong or revoked key, wrong URL, or scopes that reach no tool | Under **AI Agents → API keys**, open **Connect your agent** on the key and press **Test connection**: it runs `initialize` + `tools/list` as that key inside the site and names the cause (revoked, expired, owner disabled, no tools). Copy the client snippet from the same panel so the URL and header are right. |
| Key cannot approve its own call | Same-owner / self-approval rules | Use a different human session, or an explicit `mcp.approve` / `mcp.approve_self` scope; `*` does not grant those. Single-operator opt-in: `GORUN_MCP_SAME_OWNER_APPROVAL=true`. See [MCP.md](MCP.md). |

## Upgrade from a release tag

For a release binary, use `gorun upgrade --dry-run --data <data>` to preview
the upgrade. If the data directory is locked, stop the running service and
retry with its usual configuration.

If the new release fails, stop the new process. On a binary install,
`gorun rollback` restores the previous executable and prints a restore command
for the pre-upgrade backup. On an image install, return to the previous pinned
image. Applied SQLite migrations may be irreversible. Preserve the current data
and verify compatibility before restarting with the original secret key. If
you need the backup, restore it into a separate directory and reconcile newer
writes before switching the service to it.

Full runbook (smoke + rollback drill): [UPGRADE.md](UPGRADE.md). Summaries:
[installation — upgrades](GORUN-INSTALLATION.md#upgrades-from-release-tags--الترقية-من-وسوم-الإصدار),
[production](PRODUCTION.md).

## العربية — أين تبدأ؟

- القفل على مجلد البيانات → أوقف العملية المذكورة؛ لا تحذف `gorun.lock` أثناء التشغيل.
- حدود الدخول المشتركة خلف الوكيل / غياب HSTS → اضبط `GORUN_TRUSTED_PROXIES` ونفّذ [قائمة قبول HTTPS](../deploy/coolify.md#9-https-acceptance-checklist).
- الصحة خضراء داخل الحاوية والموقع غير متاح → افحص `https://…/healthz` من الخارج.
- الاستعادة → مجلد جديد فقط؛ انقل `restores/<stamp>/` خارج المجلد الحي قبل `serve`.
- فشل الترقية → أوقف الخدمة. يعيد `gorun rollback` الملف التنفيذي السابق ويطبع أمر الاستعادة لمجلد منفصل. تبقى ترحيلات SQLite مطبّقة؛ تحقّق من توافق الإصدار مع البيانات الحالية قبل تشغيله.
- المفتاح الجديد بعد الاستعادة → استخدم المفتاح الأصلي دائمًا.

### Verified backup / preview checks

- A failed automatic backup shows its stage on Backups and System Health. Check
  disk space/permissions and inspect the failed manifest; previous successful
  backups remain. Verification failure never advances the last successful time.
- More than the retention count may remain: partial, legacy and corrupt copies
  are preserved and do not displace verified copies.
- `gorun backup-preview` accepts only loopback addresses. Missing custom themes,
  external media and JavaScript interactions are preview limitations, not a
  reason to boot the snapshot with live integrations enabled.
- Stop preview with Ctrl+C. After a forced termination, check the OS temp folder
  for an inactive `gorun-backup-preview-*` directory. See [safe recovery](BACKUPS.md).

## Admin browser errors

Open **Operations → Errors** and filter the category to `browser` for
the count and most recent occurrence of browser failures. For the page
details, search the server logs for `admin: browser error`. These entries
include the route pattern, error kind, bundled asset and position when available,
and the request ID. Use `page_request_id` to find the server log for the page load.
Reports capture uncaught script errors, unhandled promises, failed bundled
script or stylesheet loads, and failed HTMX operations. They omit messages,
stacks, request bodies, form values and URL query strings.
