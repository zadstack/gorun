package cli

import (
	"bytes"
	"context"
	"strings"
	"testing"

	"github.com/zadstack/gorun/internal/config"
	"github.com/zadstack/gorun/internal/db"
	"github.com/zadstack/gorun/internal/kernel"
	"github.com/zadstack/gorun/internal/mailer"
)

func TestConnectionSetSecretFromStdin(t *testing.T) {
	t.Setenv("GORUN_ENV", "dev")
	dir := t.TempDir()
	cfg, err := config.Load([]string{"--data", dir})
	if err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	app, err := kernel.BootWithOptions(ctx, cfg, serviceModules(), kernel.BootOptions{})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(app.Close)
	id, version := db.NewID(), db.NewID()
	key := "connections.profile." + id
	if err := app.Deps.Settings.Set(ctx, key, map[string]string{
		"id": id, "version": version, "name": "Test MCP", "kind": "mcp",
		"endpoint": "https://provider.example/mcp", "test_status": "pass", "test_version": version,
	}); err != nil {
		t.Fatal(err)
	}

	const secret = "test-credential-123"
	var out bytes.Buffer
	if err := Run([]string{"connection", "set-secret", id, "--secret-stdin", "--data", dir}, strings.NewReader(secret+"\n"), &out); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(out.String(), secret) || !strings.Contains(out.String(), `"secret_set": true`) || !strings.Contains(out.String(), `"status": "untested"`) {
		t.Fatalf("unexpected credential update output: %s", &out)
	}
	var stored map[string]string
	if err := app.Deps.Settings.Get(ctx, key, &stored); err != nil {
		t.Fatal(err)
	}
	if stored["version"] == version || stored["test_version"] != "" || stored["endpoint"] != "https://provider.example/mcp" || strings.Contains(stored["secret"], secret) {
		t.Fatal("credential update did not preserve the profile and reset its probe state")
	}
	raw, err := mailer.DecryptSecret(cfg.SecretKey, stored["secret"])
	if err != nil || raw != `{"token":"`+secret+`"}` {
		t.Fatal("credential was not encrypted in the saved profile")
	}
	out.Reset()
	if err := Run([]string{"connection", "list", "--data", dir}, strings.NewReader(""), &out); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(out.String(), "?edit="+id+"#connection-editor") || strings.Contains(out.String(), secret) || strings.Contains(out.String(), stored["secret"]) {
		t.Fatal("list did not provide a credential-free edit link")
	}
}
