package admin_test

import (
	"net/http"
	"strings"
	"testing"
)

func TestBrowserDiagnosticsRequiresCSRFAndClassifiedInput(t *testing.T) {
	s := bootNoJobs(t)
	s.login("browser-diagnostics@example.test", "admin", "en")
	csrf := s.csrf()
	post := func(body, token string) int {
		t.Helper()
		request, err := http.NewRequest(http.MethodPost, s.srv.URL+"/admin/x/browser-diagnostics", strings.NewReader(body))
		if err != nil {
			t.Fatal(err)
		}
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("X-CSRF-Token", token)
		response, err := s.c.Do(request)
		if err != nil {
			t.Fatal(err)
		}
		defer response.Body.Close()
		return response.StatusCode
	}
	valid := `{"kind":"script","page":"/admin/users/fixture","asset":"admin.js","line":9}`
	if status := post(valid, ""); status != http.StatusForbidden {
		t.Fatalf("missing CSRF: %d", status)
	}
	for _, body := range []string{
		`{"kind":"script","page":"/admin","message":"private data"}`,
		`{"kind":"unsupported","page":"/admin"}`,
		`{"kind":"script","page":"/outside"}`,
		valid + valid,
		strings.Repeat(" ", 1024) + valid,
	} {
		if status := post(body, csrf); status != http.StatusBadRequest {
			t.Fatalf("invalid input accepted: %d", status)
		}
	}
	if status := post(valid, csrf); status != http.StatusNoContent {
		t.Fatalf("valid report: %d", status)
	}
}
