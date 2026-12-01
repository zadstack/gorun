package admin

import (
	"context"
	"html/template"
	"net/http"
	"time"

	"github.com/zadstack/gorun/internal/audit"
	"github.com/zadstack/gorun/internal/diagnostics"
	"github.com/zadstack/gorun/internal/i18n"
	"github.com/zadstack/gorun/internal/jobs"
)

const recentAuditCount = 10

// dashboardPage supplies the widgets and whether their order is personalized.
// The auth-only test placeholder renders the empty-widget branch.
type dashboardPage struct {
	Widgets        []template.HTML
	PersonalLayout bool
	Attention      []dashboardAttentionItem
}

func (h *handlers) dashboard(w http.ResponseWriter, r *http.Request) {
	var page dashboardPage
	state, err := h.dashboardLayout(r.Context())
	if err != nil {
		h.serverError(w, r, err)
		return
	}
	page.PersonalLayout = len(state.Order) > 0
	page.Attention = h.dashboardAttention(r)
	widgets, err := h.dashboardRendered(r, false)
	if err != nil {
		h.serverError(w, r, err)
		return
	}
	for _, wd := range orderedDashboard(widgets, state.Order) {
		controls, err := h.fragment(r, "pages/system/fragments/dashboard_layout_controls.html", struct {
			ID      string
			Version int64
		}{wd.ID, state.Version})
		if err != nil {
			h.serverError(w, r, err)
			return
		}
		page.Widgets = append(page.Widgets, controls+wd.HTML)
	}

	h.tpl.Render(w, r, "pages/dashboard.html", page)
}

func (h *handlers) registerWidgets() {
	h.d.Admin.AddWidget("review_queue", h.widgetReviewQueue)
	h.d.Admin.AddWidget("workspace_choice", h.widgetWorkspaceChoice)
	h.d.Admin.AddWidget("workspace_guide", h.widgetWorkspaceGuide)
	h.d.Admin.AddWidget("setup_status", h.widgetSetupStatus)
	h.d.Admin.AddWidget("quick_actions", h.widgetQuickActions)
	h.d.Admin.AddWidget("dashboard_pins", h.widgetDashboardPins)
	h.d.Admin.AddWidget("workspace", h.widgetWorkspace)
	h.d.Admin.AddWidget("recent_audit", h.widgetRecentAudit)
	h.d.Admin.AddWidget("jobs_summary", h.widgetJobs)
	h.d.Admin.AddWidget("system_summary", h.widgetSystem)
	h.d.Admin.AddWidget("canvas_gallery", h.widgetCanvasGallery)
}

// quickAction is a "new …" shortcut. Names holds a content type's singular
// name per locale (Label is the request locale's); the palette matches on
// every locale.
type quickAction struct {
	LabelKey, Label, Href, Icon string
	Names                       map[string]string
}

// quickActions lists the "new" screens the user may use: one per content
// type (when the content module is present), new user, new key. The
// dashboard widget and the command palette share it.
func (h *handlers) quickActions(ctx context.Context, r *http.Request) ([]quickAction, error) {
	var actions []quickAction
	if cs, ok := h.contentService(); ok && can(r, "content.create") {
		types, err := cs.Types(ctx)
		if err != nil {
			return nil, err
		}
		locale := i18n.Locale(ctx)
		for _, t := range types {
			name := t.Singular[locale]
			if name == "" {
				name = t.Singular["en"]
			}
			if name == "" {
				name = t.Slug
			}
			icon := t.Icon
			if icon == "" {
				icon = "file-plus"
			}
			// Assumes the content admin's "new item" URL.
			actions = append(actions, quickAction{Label: name, Href: "/admin/content/" + t.Slug + "/new", Icon: icon, Names: t.Singular})
		}
	}
	if can(r, PermUsers) {
		actions = append(actions, quickAction{LabelKey: "admin.dashboard.new_user", Href: "/admin/users/new", Icon: "user-plus"})
	}
	if can(r, PermAPIKeys) && WorkspaceShowsAdvanced(ctx, h.d.Settings) {
		actions = append(actions, quickAction{LabelKey: "admin.dashboard.new_key", Href: "/admin/agents/keys", Icon: "key-round"})
	}
	return actions, nil
}

// widgetQuickActions renders quickActions on the dashboard.
func (h *handlers) widgetQuickActions(ctx context.Context, r *http.Request) (template.HTML, error) {
	actions, err := h.quickActions(ctx, r)
	if err != nil || len(actions) == 0 {
		return "", err
	}
	return h.fragment(r, "pages/system/widgets/quick_actions.html", actions)
}

func (h *handlers) widgetRecentAudit(ctx context.Context, r *http.Request) (template.HTML, error) {
	if !can(r, PermHealth) {
		return "", nil
	}
	entries, _, err := h.d.Audit.List(ctx, audit.ListQuery{Limit: recentAuditCount})
	if err != nil {
		return "", err
	}
	return h.fragment(r, "pages/system/widgets/recent_audit.html", entries)
}

func (h *handlers) widgetJobs(ctx context.Context, r *http.Request) (template.HTML, error) {
	if !can(r, PermHealth) {
		return "", nil
	}
	stats, err := h.d.Jobs.Stats(ctx)
	if err != nil {
		return "", err
	}
	return h.fragment(r, "pages/system/widgets/jobs_summary.html", struct{ Stats jobs.Stats }{stats})
}

type systemSummary struct {
	GoVersion, DBSize, WALSize, DiskFree, Uptime, Theme string
}

func (h *handlers) widgetSystem(ctx context.Context, r *http.Request) (template.HTML, error) {
	if !can(r, PermHealth) {
		return "", nil
	}
	sum := systemSummary{GoVersion: goVersion(), DBSize: fileSize(h.d.Config.DBPath()), WALSize: fileSize(h.d.Config.DBPath() + "-wal"),
		DiskFree: "—", Uptime: time.Since(h.started).Truncate(time.Second).String(), Theme: h.activeTheme(ctx)}
	if free, _, ok := diagnostics.DiskUsage(h.d.Config.DataDir); ok {
		sum.DiskFree = humanBytes(free)
	}
	return h.fragment(r, "pages/system/widgets/system_summary.html", sum)
}
