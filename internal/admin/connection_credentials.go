package admin

import (
	"context"
	"errors"
	"net/url"
	"strings"

	"github.com/zadstack/gorun/internal/kernel"
)

const connectionsAdminPath = "/admin/settings/connections"

// ConnectionSummary is the credential-free view shared by the CLI and MCP.
type ConnectionSummary struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Kind      string `json:"kind"`
	SecretSet bool   `json:"secret_set"`
	Status    string `json:"status"`
	EditURL   string `json:"edit_url"`
}

func summarizeConnection(base string, c connectionRecord) ConnectionSummary {
	status := c.TestStatus
	if status == "" || c.TestVersion != c.Version {
		status = "untested"
	}
	return ConnectionSummary{
		ID: c.ID, Name: c.Name, Kind: c.Kind, SecretSet: c.Secret != "", Status: status,
		EditURL: base + connectionsAdminPath + "?edit=" + url.QueryEscape(c.ID) + "#connection-editor",
	}
}

// ListConnectionSummaries reads saved profiles without decrypting credentials.
func ListConnectionSummaries(ctx context.Context, d *kernel.Deps) ([]ConnectionSummary, error) {
	rows, err := (&handlers{d: d}).listConnections(ctx)
	if err != nil {
		return nil, err
	}
	base := kernel.BaseURL(ctx, d)
	result := make([]ConnectionSummary, 0, len(rows))
	for _, row := range rows {
		result = append(result, summarizeConnection(base, row))
	}
	return result, nil
}

// SetConnectionSecret replaces credentials on a saved profile from the local
// operator CLI. Its current version protects concurrent profile edits.
func SetConnectionSecret(ctx context.Context, d *kernel.Deps, id, secret string) (ConnectionSummary, error) {
	h := &handlers{d: d}
	c, err := h.loadConnection(ctx, id)
	if connectionMissing(err) {
		return ConnectionSummary{}, errors.New("connection not found; use gorun connection list")
	}
	if err != nil {
		return ConnectionSummary{}, err
	}
	var credentials connectionSecrets
	switch c.Kind {
	case "ai", "mcp":
		credentials.Token = secret
		if strings.TrimSpace(secret) == "" || !validConnectionSecret(secret) {
			return ConnectionSummary{}, errors.New("connection requires a valid bearer token")
		}
	case "s3":
		access, key, _ := strings.Cut(secret, ":")
		credentials.AccessKey, credentials.SecretKey = strings.TrimSpace(access), strings.TrimSpace(key)
		if credentials.AccessKey == "" || credentials.SecretKey == "" || !validConnectionSecret(access) || !validConnectionSecret(key) {
			return ConnectionSummary{}, errors.New("S3 credentials must be one line in ACCESS_KEY:SECRET_KEY format")
		}
	default:
		return ConnectionSummary{}, errConnectionInvalid
	}
	c.Secret, err = h.encryptConnectionSecrets(credentials)
	if err != nil {
		return ConnectionSummary{}, err
	}
	version := c.Version
	c = changedConnection(c)
	if err := h.writeConnection(ctx, c, version, "connections.secret_cli", false); err != nil {
		return ConnectionSummary{}, err
	}
	return summarizeConnection(kernel.BaseURL(ctx, d), c), nil
}
