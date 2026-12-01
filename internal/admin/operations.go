package admin

import "net/http"

type operationsPage struct {
	Jobs          []jobView
	JobsTotal     int
	BackupIssue   string
	Errors        []errorInventoryRow
	CanViewErrors bool
}

func (h *handlers) operations(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	list, total, err := listJobs(ctx, h.d.DB, "dead", 1, 6)
	if err != nil {
		h.serverError(w, r, err)
		return
	}
	page := operationsPage{Jobs: viewJobs(list), JobsTotal: total, CanViewErrors: inventoryOwner(ctx)}
	if can(r, PermBackup) {
		check := h.backupHealth(ctx, func(key string, _ ...any) string { return key })
		if check.Status != CheckOK {
			page.BackupIssue = check.Detail
		}
	}
	if page.CanViewErrors {
		rows, err := h.errorInventoryRows(ctx, errorInventoryFilter{Source: "runtime"})
		if err != nil {
			h.serverError(w, r, err)
			return
		}
		page.Errors = rows[:min(len(rows), 4)]
	}
	w.Header().Set("Cache-Control", "private, no-store")
	h.tpl.Render(w, r, "pages/system/operations.html", page)
}
