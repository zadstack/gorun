# Admin workspace

The admin is bilingual (**Arabic** and **English**) with full RTL when Arabic is active. Use this page for day-to-day layout; first public site steps are in [SITE_BUILDER.md](SITE_BUILDER.md), themes in [THEMES.md](THEMES.md), agents in [MCP.md](MCP.md).

## Bilingual admin (AR / EN)

- **UI language:** the top bar has a locale switch (`POST /admin/locale`) that toggles Arabic ⇄ English for the signed-in session. Arabic layouts are RTL.
- **Account default:** **Users → edit user → Locale** sets that person's preferred admin locale.
- **Site locale (public):** **Settings → General → Locale** (`site.locale`) chooses the default public language; other supported locales are served under `/<locale>/…`.
- **Content language:** new posts and pages default to the signed-in admin UI language (not `site.locale`). The editor shows an explicit **Content language** picker on create; use **Translations** on an existing item to add another locale.
- Admin strings ship in both catalogs; if a key is missing in one language the other is used as fallback.

Switching the admin UI language does not change the public `site.locale` or rewrite published URLs by itself. It does change the default content language for new items until you pick otherwise in the editor.

## My account

Select your name in the top bar to open **My account** (`/admin/account`). It holds your name and dashboard language, your sign-in email (changing it needs your current password; addresses stay unique), your password (current password, at least 10 characters; changing it signs out your other devices and cancels unused sign-in links), [two-factor authentication](LOGIN-SECURITY.md#two-factor-authentication-totp) (authenticator app with a QR code, and [passkeys](LOGIN-SECURITY.md#passkeys)) and the list of signed-in devices with browser, IP address, sign-in time and last activity (refreshed at most every five minutes). **Sign out** ends one other device; **Sign out other devices** ends all but this one. Users who may manage API keys get a link to them. Every change is recorded in the audit log.

## Notifications

The bell in the top bar shows how many items wait for you and opens a short list; **View all notifications** opens `/admin/notifications`. Items are worked out from current data each time and follow your permissions:

| Item | Shown to |
|---|---|
| Agent actions waiting for approval | `mcp.approve` |
| Content submitted for review (status *pending*) by someone else | `content.publish`, except authors and contributors |
| Comments awaiting moderation (one item with the count) | `comments.moderate` |
| Agent channel hand-offs addressed to you | `workagents.manage` |
| Failed background jobs, backups and updates (last 7 days) | `system.health`, `system.backup`, `system.update` |

Opening an item marks it read and goes to the page where you act; **Mark as read** and **Mark all as read** do the same without leaving. Only the read marks are stored (`notifications_read`, removed after 60 days). The count refreshes every 90 seconds and when the tab becomes visible; there is no websocket. Without JavaScript the bell is a link to the full page. Modules add items with `d.Admin.AddNotificationSource` (with a `Category` so users can mute it for delivery).

**Email and Telegram.** My account → **Email and Telegram delivery** (`/admin/account/notifications`, also linked from the bell panel) sends the same items outside the app: email right away or as a daily digest at a chosen UTC hour, and Telegram after linking your account to the site's bot. You can mute categories and send yourself a test. Administrators set up the bot under **Integrations → Notification delivery** (`/admin/settings/notifications`). Messages carry titles, counts and admin links only, and each run checks your permissions again. Details: [NOTIFICATIONS.md](NOTIFICATIONS.md).

## Dashboard

The dashboard separates everyday work from diagnostics. It opens with a short guide, integration setup status and quick actions, followed by your pinned tools, recent content, audit activity, jobs, system information and your saved canvases. Additional module widgets continue to work.

Open **Customize** before arranging dashboard sections by dragging or with their arrow buttons; the order is saved for your account, and **Restore default order** returns to the default layout.

The recent-content table shows the most recently updated items in public content types, including unpublished items the signed-in user can access. Authors and contributors see only their own items. Private intake reports never enter this table. Titles open the existing content editor; the dashboard never publishes or saves content.

Integration setup status reads local configuration only: opening the dashboard does not test any provider connection.

The [setup checklist and independent Edge manager](EDGE-MANAGER.md) extend the saved setup summary. New default layouts place setup first and collapse diagnostics; saved personal order remains unchanged.

## Pin tools to the dashboard

Use **Add to quick access** beside an authorized contextual page tab (with touch, mouse or keyboard). The item becomes a personal dashboard panel and a main-sidebar **Quick access** shortcut immediately; its contextual page tab is hidden on the next page navigation or reload. Use **Remove from quick access** beside the sidebar shortcut, or **Return to navigation** on its dashboard panel, to unpin it. The sidebar and an on-page dashboard widget refresh immediately; the contextual tab returns on the next page navigation or reload. Pins and their order survive reload and are private to your account. Quick access rechecks current permissions and workspace visibility; hidden or unavailable destinations are not exposed. An old `builder.identity` pin projects to the authorized `site-builder` entry and duplicates are combined without rewriting saved preferences. Pinning never changes roles, calls a provider or publishes content, and panels recheck your current permissions.

See [Personal quick access](SIDEBAR-QUICK-ACCESS.md) for saved-state refresh, legacy pin compatibility and permission filtering.

The canvas gallery shows only your own saved canvases, with a few safe content previews per board.

## Sections and contextual tabs

The primary sidebar has up to six entries: **Home**, **Content**, **Website**, **Canvas & agents**, **Inbox** and **Settings**. **Store** appears only when a permitted commerce entry is available. Empty sections are omitted. Content includes content types and taxonomies; Website combines appearance, menus, SEO and redirects. Settings contains general settings, team/roles, integrations and system tools. Unknown extension groups remain accessible under Settings.

Select a section to see its page tabs above the current screen. Larger sections have a compact category switch above the tabs (for example **Settings → Team & roles → Users**). These are ordinary links and work without JavaScript. Nested editors keep their parent section selected. Existing URLs and route permissions are unchanged.

### One place for each destination

Every page has one visible owner in the shell, so a link never appears twice:

| Destination | Where it lives |
|---|---|
| Posts, pages, media, comments, taxonomies | **Content** tabs |
| Site design, themes, template overrides, menus, SEO, redirects, analytics | **Website** tabs |
| Canvases, approvals, agents and workflows | **Canvas & agents** tabs |
| Provider settings, saved connections and API or agent keys | **Settings → Integrations** |
| General settings, users and roles, backups, health, jobs, updates | **Settings** tabs |
| Anything you pinned | **Quick access** in the sidebar and a dashboard panel (its tab hides) |

The topbar holds search, **Commands** (Ctrl/⌘ K) and **View site**. The right rail (left in Arabic) holds agents only: the agents launcher and your agent shortcuts. On phones the agents launcher floats at the bottom and the sections open from the menu button. The dashboard ends with an administration directory listing the structure, settings, integrations and operations pages not already shown on it. The command palette reaches every page you may open.

Rows with several actions (API keys, saved connections) show one actions button (⋯): open it with a click, **Enter** or **↓**, move with the arrow keys, **Home** and **End**, and close with **Esc**, which returns focus to the button. Without JavaScript the actions show inline. Destructive actions on detail pages (deleting a user, role, form, product or billing server, uninstalling an extension) sit in a **Danger zone** at the bottom of the page and still ask for confirmation.

## Arrange the sidebar

Open **Customize sidebar**, which remains available even when every other link is hidden. Move groups and items with their up/down buttons, choose visible links and save. The order and visibility are saved for your own user account. Keyboard controls are supported. **Restore defaults** clears both order and visibility preferences.

Ordering and hiding never grant or revoke permissions. New permitted module links remain available, and removed links do not break the saved order. Other team members keep their own preferences.

## Command palette and keyboard shortcuts

Press **Ctrl K** (**⌘ K** on a Mac) on any admin page, or use the **Commands** button beside the topbar search, to open the command palette. Type to filter; **↑ ↓**, **Home** and **End** move, **Enter** opens, **Esc** closes and returns focus. With an empty query it shows your recent choices, the quick actions and the admin pages.

- **Pages** come from your permission-filtered navigation (the same items as the sidebar and the global search), so the palette never lists a page you cannot open. Items hidden from your sidebar still appear.
- **Actions** are the dashboard's quick actions (new item of each content type you may create, new user, new API key) plus **Upload media** and **Open settings** when your navigation holds the Media library or Settings. Nothing is added that the navigation or the quick actions would not offer.
- **Content** and **Users** are live results of the global search (`/admin/x/webmcp/search`, the same permission rules: authors and contributors see their own items, users need `users.manage`), requested 200 ms after you stop typing; a newer query cancels the older request.
- The last entry, **Search everything**, opens the full search page.
- Matching works on labels in both admin languages: an Arabic admin can type `settings`, an English admin `الإعدادات`. Case, Latin accents and Arabic marks are ignored, and alef forms (أ إ آ ٱ), ya/alef maqsura, ta marbuta/ha and tatweel are folded, so `اعدادات` finds «الإعدادات». Exact and prefix matches rank first, then word starts, substrings and letters in order.
- Your last five choices are remembered in this browser only (`localStorage`, key `gorun.palette.recent`); private windows simply start empty.

The palette loads its list from `GET /admin/x/palette` (admin session, JSON `{pages, actions}`, each `{label, alt, href, icon, section}` where `alt` holds the labels in the other admin language) the first time it opens on a page. Without JavaScript nothing changes: the topbar search form still submits to `/admin/search`.

**On canvas pages** Ctrl/⌘ K keeps opening canvas search (cards and boards); the global palette defers to it there and opens with the **Commands** button.

Press **?** to see every shortcut:

| Keys | Action |
|---|---|
| Ctrl/⌘ K | Open the command palette |
| `/` | Focus the topbar search |
| `?` | Show the shortcut map |
| `g` then `h` / `c` / `m` / `s` / `a` | Go to home, content (posts, or the first content type you may open), media, settings, approvals |
| Ctrl/⌘ S | Save in the content editor (presses its **Save** button; autosave keeps running) |
| Esc | Close a dialog |

The `g` destinations are rendered from your authorized navigation: a key whose page you may not open is not bound and not listed (for example `g a` needs agent approvals, `g s` needs `settings.manage`). Plain-key shortcuts never fire while focus is in a text field, select, textarea or editable area, during IME composition, or while a dialog is open; Ctrl/⌘ S works inside fields and only where the page marks a save button (`data-shortcut-save`), otherwise the browser keeps its own shortcut. Letters follow the physical key, so the shortcuts also work with an Arabic keyboard layout. The scripts are `web/admin/static/command-palette.js` and `web/admin/static/shortcuts.js`.

## العربية

لوحة الإدارة ثنائية اللغة (عربية وإنجليزية) مع RTL كامل عند اختيار العربية. بدّل لغة الواجهة من زر اللغة في الشريط العلوي. لغة الحساب الافتراضية من **المستخدمون ← تعديل ← اللغة**. لغة الموقع العامة من **الإعدادات ← عام** ولا تتغير تلقائيًا عند تبديل لغة الواجهة.

الرئيسية تبدأ بدليل قصير وحالة إعداد التكاملات والإجراءات السريعة، ثم أدواتك المثبّتة وآخر المحتوى والنشاط والمهام والنظام ولوحاتك المحفوظة. افتح «تخصيص» ثم رتّب الأقسام بالسحب أو أزرار الأسهم، ويُحفظ الترتيب لحسابك. الكاتب والمساهم يشاهدان محتواهما فقط، ولا تدخل البلاغات الخاصة في الجدول. حالة الإعداد تقرأ الإعدادات المحلية فقط ولا تختبر أي مزوّد.

استخدم زر «إضافة إلى الوصول السريع» بجانب تبويب الصفحة داخل قسمها؛ يظهر الاختصار في القائمة الرئيسية واللوحة الشخصية فورًا، ويختفي تبويب الصفحة عند الانتقال التالي أو إعادة التحميل. لإلغاء التثبيت استخدم «إزالة من الوصول السريع» بجانب اختصار القائمة، أو «إرجاع إلى التنقل» في لوحته داخل الرئيسية. تتحدث القائمة واللوحة الموجودة في الصفحة فورًا، ويعود تبويب الصفحة عند الانتقال التالي أو إعادة التحميل. التثبيت لا يغيّر الصلاحيات ولا ينشر أي محتوى.

القائمة الرئيسية تجمع الصفحات في ستة أقسام كحد أقصى: الرئيسية، المحتوى، الموقع، الكانفس والوكلاء، الوارد والإعدادات. يظهر المتجر عند توفر أدوات تجارة مسموح بها. اختر القسم ثم التبويب المطلوب؛ الإعدادات تجمع العام والفريق والتكاملات والنظام. تختفي الأقسام الفارغة، وتبقى روابط الإضافات الجديدة متاحة داخل الإعدادات. لكل صفحة مكان واحد ظاهر: تبويبات قسمها أو الوصول السريع إن ثبّتّها. الشريط العلوي فيه البحث والأوامر وعرض الموقع فقط، والشريط الجانبي المقابل للوكلاء فقط (زر الوكلاء واختصاراتهم). المظهر والقوالب والنسخ الاحتياطية وصحة النظام داخل تبويبات الموقع والإعدادات، ولوحة الأوامر (Ctrl K) تصل لأي صفحة. الإجراءات الإضافية في صفوف مفاتيح API والاتصالات داخل زر إجراءات (⋯) يعمل بالأسهم وEsc، والإجراءات الخطرة كالحذف في قسم «منطقة الخطر» أسفل الصفحة.

لوحة الأوامر: اضغط Ctrl K (أو ⌘ K على ماك) أو زر «الأوامر» بجانب البحث. تعرض الصفحات والإجراءات المسموح لك بها ونتائج المحتوى والمستخدمين، والبحث يتجاهل التشكيل والهمزات والفرق بين ى/ي وة/ه، ويقبل الاسم العربي أو الإنجليزي للصفحة. في صفحات الكانفس يبقى Ctrl K لبحث الكانفس. اضغط ? لعرض الاختصارات: / للبحث، g ثم h/c/m/s/a للرئيسية والمحتوى والوسائط والإعدادات والموافقات (حسب صلاحياتك)، وCtrl S للحفظ في محرر المحتوى. لا تعمل الاختصارات أثناء الكتابة في حقل.

من «تخصيص القائمة» يمكنك تحريك المجموعات والعناصر بأزرار لأعلى ولأسفل، وإظهارها أو إخفاؤها، ثم حفظ الترتيب لحسابك فقط. «استعادة الافتراضي» تعيد الترتيب والظهور الأصليين. الصلاحيات لا تتغير.

اضغط اسمك في الشريط العلوي لفتح «حسابي»: الاسم ولغة لوحة التحكم، والبريد (يتطلب كلمة المرور الحالية)، وكلمة المرور (تغييرها يُخرج أجهزتك الأخرى)، والمصادقة الثنائية، والأجهزة المسجّل دخولها مع تسجيل خروج جهاز أو كل الأجهزة الأخرى. الجرس في الشريط العلوي يعرض ما ينتظرك حسب صلاحياتك: موافقات الوكلاء، والمحتوى المرسل للمراجعة، والتعليقات بانتظار الإشراف، وإسناد مهام في قنوات الوكلاء، والمهام والنسخ الاحتياطية والتحديثات الفاشلة. فتح العنصر يحدده كمقروء وينقلك إلى صفحة التنفيذ.

أول موقع عام: [SITE_BUILDER.md](SITE_BUILDER.md). تبديل القالب: **المظهر ← القوالب**، والتفاصيل في [THEMES.md](THEMES.md).

## Site design

**Website → Design → Site design** shares a saved-site summary and two page tabs: Build site and Visual identity. Creating drafts, activating a prepared site and saving identity remain separate explicit actions. The local identity sample never saves itself. The Build tab requires all existing builder permissions; settings-only users can still open identity. See [the workspace guide](SITE-DESIGN-WORKSPACE.md).
