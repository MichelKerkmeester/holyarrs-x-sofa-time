package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"sort"
)

// serverEntry is one saved server. Key is "keychain" or the path of the key
// file. The key itself never stands in this file.
type serverEntry struct {
	URL string `json:"url"`
	Key string `json:"key"`
}

// config is the content of servers.json.
type config struct {
	Default string                 `json:"default"`
	Servers map[string]serverEntry `json:"servers"`
}

const (
	// configEnv names the settings folder for one run.
	configEnv = "HOLYARRS_CLI_CONFIG"
	// serverEnv picks a server for one run.
	serverEnv = "HOLYARRS_CLI_SERVER"
)

// configDir is $HOLYARRS_CLI_CONFIG, else ~/.config/holyarrs-cli. The folder
// holds only this program's files, so it is created with mode 0700.
func configDir() (string, error) {
	dir := os.Getenv(configEnv)
	if dir == "" {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", err
		}
		dir = filepath.Join(home, ".config", "holyarrs-cli")
	}
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return "", err
	}
	return dir, nil
}

// loadConfig reads servers.json. A missing file means no servers yet.
func loadConfig(dir string) (*config, error) {
	c := &config{Servers: map[string]serverEntry{}}
	b, err := os.ReadFile(filepath.Join(dir, "servers.json"))
	if errors.Is(err, os.ErrNotExist) {
		return c, nil
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(b, c); err != nil {
		return nil, fmt.Errorf("servers.json is not readable: %w", err)
	}
	if c.Servers == nil {
		c.Servers = map[string]serverEntry{}
	}
	return c, nil
}

// saveConfig writes servers.json with mode 0600. The write goes through a
// temporary file and a rename, so a stop halfway loses no server.
func saveConfig(dir string, c *config) error {
	b, err := json.MarshalIndent(c, "", "  ")
	if err != nil {
		return err
	}
	tmp := filepath.Join(dir, ".servers.json.tmp")
	if err := os.WriteFile(tmp, b, 0o600); err != nil {
		return err
	}
	if err := os.Chmod(tmp, 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, filepath.Join(dir, "servers.json"))
}

// cachePath is the route list cache of one server.
func cachePath(dir, name string) string {
	return filepath.Join(dir, "cache", name+".json")
}

var namePattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*$`)

// validName keeps a server name safe as a file name, because key files and
// cache files carry it, and as a keychain account.
func validName(name string) bool {
	return len(name) > 0 && len(name) <= 64 && namePattern.MatchString(name)
}

// pickServer resolves the server a command works with: the --server flag,
// then HOLYARRS_CLI_SERVER, then the default.
func (c *config) pickServer(flagName string) (string, serverEntry, *cliError) {
	name := flagName
	if name == "" {
		name = os.Getenv(serverEnv)
	}
	if name == "" {
		name = c.Default
	}
	if name == "" {
		return "", serverEntry{}, errf(exitUsage, "No server is set up. Run: holyarrs-cli server add <name> <address>")
	}
	entry, ok := c.Servers[name]
	if !ok {
		return "", serverEntry{}, errf(exitUsage, "No server named %s is set up. Run: holyarrs-cli server list", name)
	}
	return name, entry, nil
}

// sortedNames lists the server names in a stable order.
func (c *config) sortedNames() []string {
	names := make([]string, 0, len(c.Servers))
	for n := range c.Servers {
		names = append(names, n)
	}
	sort.Strings(names)
	return names
}
