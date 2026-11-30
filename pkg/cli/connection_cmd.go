package cli

import (
	"context"
	"errors"
	"io"
	"strings"

	"github.com/zadstack/gorun/internal/admin"
	"github.com/zadstack/gorun/internal/config"
	"github.com/zadstack/gorun/internal/kernel"
)

const connectionUsage = "usage: gorun connection list [--data DIR] | set-secret ID --secret-stdin [--data DIR]"

func connectionCmd(args []string, in io.Reader, out io.Writer) error {
	if len(args) == 0 || keyHelpArgs(args) {
		return errors.New(connectionUsage)
	}
	sub := args[0]
	dataDir, rest, err := stringFlag(args[1:], "data")
	if err != nil {
		return err
	}
	var id, secret string
	switch sub {
	case "list":
		if len(rest) != 0 {
			return errors.New(connectionUsage)
		}
	case "set-secret":
		if len(rest) != 2 || strings.HasPrefix(rest[0], "-") || rest[1] != "--secret-stdin" {
			return errors.New(connectionUsage)
		}
		id = rest[0]
		secret, err = readSecretLine(in)
		if err != nil {
			return err
		}
	default:
		return errors.New(connectionUsage)
	}

	var configArgs []string
	if dataDir != "" {
		configArgs = []string{"--data", dataDir}
	}
	cfg, err := config.Load(configArgs)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), serviceTimeout)
	defer cancel()
	app, err := kernel.BootWithOptions(ctx, cfg, serviceModules(), kernel.BootOptions{})
	if err != nil {
		return err
	}
	defer app.Close()

	if sub == "list" {
		rows, err := admin.ListConnectionSummaries(ctx, app.Deps)
		if err != nil {
			return err
		}
		return printJSON(out, struct {
			Connections []admin.ConnectionSummary `json:"connections"`
		}{rows})
	}
	row, err := admin.SetConnectionSecret(ctx, app.Deps, id, secret)
	if err != nil {
		return err
	}
	return printJSON(out, row)
}
