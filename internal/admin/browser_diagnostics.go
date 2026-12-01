package admin

import (
	"encoding/json"
	"io"
	"io/fs"
	"net/http"
	"path"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/zadstack/gorun/internal/auth"
	"github.com/zadstack/gorun/internal/httpx"
	"github.com/zadstack/gorun/web"
)

type browserReportWindow struct {
	mu    sync.Mutex
	start time.Time
	count int
}

func (window *browserReportWindow) allow(now time.Time) bool {
	window.mu.Lock()
	defer window.mu.Unlock()
	if now.Sub(window.start) >= time.Minute {
		window.start, window.count = now, 0
	}
	if window.count >= 120 {
		return false
	}
	window.count++
	return true
}

var pageRequestID = regexp.MustCompile(`^[0-9A-HJKMNP-TV-Z]{26}$`)

func (h *handlers) browserDiagnostic(w http.ResponseWriter, r *http.Request) {
	if auth.UserFromContext(r.Context()) == nil {
		w.WriteHeader(http.StatusForbidden)
		return
	}
	if !h.browserReports.allow(time.Now()) {
		w.WriteHeader(http.StatusTooManyRequests)
		return
	}
	var report struct {
		Kind          string `json:"kind"`
		Page          string `json:"page"`
		PageRequestID string `json:"page_request_id"`
		Asset         string `json:"asset"`
		Line          int    `json:"line"`
		Column        int    `json:"column"`
		Status        int    `json:"status"`
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&report) != nil || decoder.Decode(new(any)) != io.EOF ||
		!slices.Contains([]string{"script", "promise", "asset", "htmx"}, report.Kind) ||
		(report.Page != "/admin" && !strings.HasPrefix(report.Page, "/admin/")) {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	// Resolve the route without invoking it, so record IDs and untrusted URL
	// components do not become log attributes.
	relative := strings.TrimPrefix(report.Page, "/admin")
	if relative == "" {
		relative = "/"
	}
	route := h.d.Router.Admin.Find(chi.NewRouteContext(), http.MethodGet, relative)
	if route == "" {
		route = "/{unknown}"
	}
	asset := ""
	if report.Asset != "" && fs.ValidPath(report.Asset) && !strings.Contains(report.Asset, "..") &&
		(path.Ext(report.Asset) == ".js" || path.Ext(report.Asset) == ".css") {
		if _, err := fs.Stat(web.FS, "admin/static/"+report.Asset); err == nil {
			asset = report.Asset
		}
	}
	requestID := ""
	if pageRequestID.MatchString(report.PageRequestID) {
		requestID = report.PageRequestID
	}
	h.d.Log.ErrorContext(r.Context(), "admin: browser error",
		"route", "/admin"+route, "kind", report.Kind, "asset", asset,
		"line", min(max(report.Line, 0), 1000000), "column", min(max(report.Column, 0), 1000000),
		"http_status", min(max(report.Status, 0), 599), "page_request_id", requestID,
		"request_id", httpx.RequestIDFromContext(r.Context()))
	w.WriteHeader(http.StatusNoContent)
}
