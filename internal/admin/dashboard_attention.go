package admin

import (
	"net/http"
	"net/url"
	"slices"
	"strings"
	"time"
)

type dashboardAttentionItem struct {
	TitleKey, Name, DetailKey, At, Href, ActionKey, Icon string
	Count                                                int
}

func (h *handlers) dashboardAttention(r *http.Request) []dashboardAttentionItem {
	ctx := r.Context()
	var items []dashboardAttentionItem
	if can(r, PermHealth) {
		stats, err := h.d.Jobs.Stats(ctx)
		if err != nil {
			h.d.Log.Warn("admin: dashboard job status", "err", err)
		} else if stats.Dead > 0 {
			item := dashboardAttentionItem{TitleKey: "admin.dashboardattention.jobs", Count: stats.Dead, Href: "/admin/system/jobs?status=dead", ActionKey: "admin.dashboardattention.review_jobs", Icon: "list-checks"}
			rows, err := h.d.Jobs.List(ctx, "dead", 1)
			if err == nil && len(rows) > 0 {
				item.At = rows[0].UpdatedAt
			}
			items = append(items, item)
		}
	}
	if can(r, PermBackup) {
		check := h.backupHealth(ctx, func(key string, _ ...any) string { return key })
		if check.Status != CheckOK {
			var state backupScheduleState
			_ = h.d.Settings.Get(ctx, SettingBackupScheduleState, &state)
			at := state.AttemptAt
			if last := backupScheduleLast(ctx, h.d); at == "" && !last.IsZero() {
				at = last.Format(time.RFC3339)
			}
			items = append(items, dashboardAttentionItem{TitleKey: "admin.dashboardattention.backups", DetailKey: check.Detail, At: at, Href: "/admin/system/backups", ActionKey: "admin.dashboardattention.review_backups", Icon: "archive"})
		}
	}
	if can(r, PermSettings) && WorkspaceShowsAdvanced(ctx, h.d.Settings) {
		rows, err := h.listConnections(ctx)
		if err != nil {
			h.d.Log.Warn("admin: dashboard connection status", "err", err)
		}
		slices.SortStableFunc(rows, func(a, b connectionRecord) int { return strings.Compare(b.TestedAt, a.TestedAt) })
		for _, row := range rows {
			if row.TestStatus == "fail" {
				items = append(items, dashboardAttentionItem{
					TitleKey: "admin.dashboardattention.connection", Name: row.Name, At: row.TestedAt,
					Href:      connectionsAdminPath + "?edit=" + url.QueryEscape(row.ID) + "#connection-test-result",
					ActionKey: "admin.dashboardattention.review_connection", Icon: "link",
				})
			}
		}
	}
	return items
}
