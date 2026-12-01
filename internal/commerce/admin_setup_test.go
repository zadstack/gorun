package commerce

import (
	"context"
	"net/http"
	"testing"
)

func TestAdminSetupLaunchChecklist(t *testing.T) {
	e := boot(t)
	e.signInAdmin("admin@example.com", "admin")
	resp, page := e.do("GET", "/admin/commerce/setup", nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("setup: %d\n%s", resp.StatusCode, page)
	}
	mustContain(t, page,
		`/admin/commerce/settings`,
		`/webhooks/stripe`,
		`data-setup-step="stripe"`,
		`data-setup-step="webhook"`,
		`/admin/commerce/servers/new`,
		`/admin/commerce/products/new`,
		`/admin/commerce/products`, // nav includes launch + products
	)
	e.signInAdmin("ed@example.com", "editor")
	if r, _ := e.do("GET", "/admin/commerce/setup", nil); r.StatusCode != http.StatusForbidden {
		t.Fatalf("editor: %d", r.StatusCode)
	}
}

func TestAdminSetupReportsCredentialSourcesForSelectedMode(t *testing.T) {
	e := boot(t)
	ctx := context.Background()
	h := &adminHandlers{svc: e.svc}
	if page := h.setupData(ctx); !page.StripeFromEnv || !page.WebhookFromEnv {
		t.Fatal("live mode should report the configured environment fallback")
	}
	if err := e.svc.d.Settings.Set(ctx, SettingStripeMode, "test"); err != nil {
		t.Fatal(err)
	}
	if page := h.setupData(ctx); page.StripeReady || page.WebhookReady || page.StripeFromEnv || page.WebhookFromEnv {
		t.Fatal("test mode should start unconfigured even when live environment keys exist")
	}
	if err := e.svc.setSecretSetting(ctx, SettingStripeTestKey, "sk_test_checklist"); err != nil {
		t.Fatal(err)
	}
	if err := e.svc.setSecretSetting(ctx, SettingWebhookTest, "whsec_checklist"); err != nil {
		t.Fatal(err)
	}
	if page := h.setupData(ctx); !page.StripeReady || !page.WebhookReady || !page.StripeFromDB || !page.WebhookFromDB || page.StripeFromEnv || page.WebhookFromEnv {
		t.Fatal("test mode should report readiness from its own encrypted settings")
	}
}
