package main

import (
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

// cmdServer runs server add, list, use and remove.
func cmdServer(args []string, g *globals, stdin *os.File, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return errf(exitUsage, "Run: holyarrs-cli server add|list|use|remove")
	}
	switch args[0] {
	case "add":
		return cmdServerAdd(args[1:], g, stdin, stdout, stderr)
	case "list":
		return cmdServerList(g, stdout)
	case "use":
		return cmdServerUse(args[1:], g, stdout)
	case "remove":
		return cmdServerRemove(args[1:], g, stdout, stderr)
	default:
		return errf(exitUsage, "Unknown server command %s. Run: holyarrs-cli server add|list|use|remove", args[0])
	}
}

// cmdServerAdd runs server add <name> <address> [--key-file [path]]
// [--replace]. It checks GET /ping without the key, then GET /api/v1/auth/me
// with it, and only then saves. A bad key saves nothing.
func cmdServerAdd(args []string, g *globals, stdin *os.File, stdout, stderr io.Writer) *cliError {
	var name, address, keyFile string
	var replace bool
	var positional []string
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--replace":
			replace = true
		case a == "--key-file":
			// The path is optional. Without it the key goes to the
			// default file of the settings folder.
			if i+1 < len(args) && !strings.HasPrefix(args[i+1], "-") {
				i++
				keyFile = args[i]
			} else {
				keyFile = "-"
			}
		case strings.HasPrefix(a, "--key-file="):
			keyFile = strings.TrimPrefix(a, "--key-file=")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli server add <name> <address> [--key-file [path]] [--replace]", a)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 2 {
		return errf(exitUsage, "Run: holyarrs-cli server add <name> <address> [--key-file [path]] [--replace]")
	}
	name, address = positional[0], positional[1]
	if !validName(name) {
		return errf(exitUsage, "That name cannot be used: %s. Use letters, digits, dot, dash or underscore, and start with a letter or digit.", name)
	}
	// The address is checked before anything is sent.
	pingClient, cerr := newClient(address, "", g.timeout)
	if cerr != nil {
		return cerr
	}
	dir, err := configDir()
	if err != nil {
		return errf(exitUsage, "Cannot open the settings folder: %s", err)
	}
	cfg, err := loadConfig(dir)
	if err != nil {
		return errf(exitUsage, "Cannot read the server list: %s", err)
	}
	if _, exists := cfg.Servers[name]; exists && !replace {
		return errf(exitUsage, "A server named %s exists. Add --replace to change it.", name)
	}
	keyRef := defaultKeyRef(dir, name)
	if keyFile == "-" {
		keyRef = filepath.Join(dir, "keys", name)
	} else if keyFile != "" {
		abs, err := filepath.Abs(keyFile)
		if err != nil {
			return errf(exitUsage, "Cannot use the key file path %s: %s", keyFile, err)
		}
		keyRef = abs
	}
	// A key file that already exists must hold a HolyArrs key. Any other
	// file is refused, so the add never overwrites something that is not
	// ours.
	if keyRef != "keychain" {
		if b, err := os.ReadFile(keyRef); err == nil {
			if !keyPattern.MatchString(strings.TrimSpace(string(b))) {
				return errf(exitUsage, "%s exists and does not hold a HolyArrs key. Choose another path with --key-file.", keyRef)
			}
		} else if !errors.Is(err, os.ErrNotExist) {
			return errf(exitUsage, "Cannot read the key file %s: %s", keyRef, err)
		}
	}
	key, cerr := promptKey(stdin, stderr)
	if cerr != nil {
		return cerr
	}
	if !keyPattern.MatchString(key) {
		return errf(exitUsage, "That is not an API key. A HolyArrs key starts with hak_. Nothing was saved.")
	}
	// Ping stays without the key: the key goes out only after the address
	// has answered like a HolyArrs.
	if _, cerr := pingClient.do("GET", "/ping", nil); cerr != nil {
		if cerr.code == exitUnreachable {
			return cerr
		}
		return errf(exitUnreachable, "Cannot reach %s: GET /ping answered with status %d.", address, cerr.status)
	}
	c, cerr := newClient(address, key, g.timeout)
	if cerr != nil {
		return cerr
	}
	if _, cerr := c.do("GET", "/api/v1/auth/me", nil); cerr != nil {
		return cerr
	}
	// Read the old key before the new one overwrites it, so a failed save
	// can put the old state back.
	oldEntry, hadOld := cfg.Servers[name]
	var oldKey string
	if hadOld {
		oldKey, _ = readStoredKey(oldEntry.Key, name)
	}
	if cerr := writeKey(keyRef, name, key); cerr != nil {
		return cerr
	}
	cfg.Servers[name] = serverEntry{URL: address, Key: keyRef}
	if cfg.Default == "" {
		cfg.Default = name
	}
	if err := saveConfig(dir, cfg); err != nil {
		// Put the old state back: the old key at its old place, and no
		// new copy elsewhere.
		if hadOld {
			if oldEntry.Key != keyRef {
				_ = deleteKey(keyRef, name)
			}
			if oldKey != "" {
				_ = writeKey(oldEntry.Key, name, oldKey)
			}
		} else {
			_ = deleteKey(keyRef, name)
		}
		return errf(exitUsage, "Cannot save the server list: %s", err)
	}
	// The settings are saved. Remove the old copy when the key moved, and
	// the route cache when the address changed.
	if hadOld && oldEntry.Key != keyRef {
		if cerr := deleteKey(oldEntry.Key, name); cerr != nil {
			fmt.Fprintf(stderr, "%s\n", cerr.msg)
		}
	}
	if hadOld && oldEntry.URL != address {
		if err := os.Remove(cachePath(dir, name)); err != nil && !os.IsNotExist(err) {
			fmt.Fprintf(stderr, "Cannot remove the cache of %s: %s\n", name, err)
		}
	}
	if keyRef == "keychain" {
		fmt.Fprintf(stdout, "Added server %s at %s. The key is in the keychain.\n", name, outText(address))
	} else {
		fmt.Fprintf(stdout, "Added server %s at %s. The key is in %s.\n", name, outText(address), outText(keyRef))
	}
	if warn := plainHTTPWarn(address); warn != "" {
		fmt.Fprintf(stderr, "%s\n", outText(warn))
	}
	return nil
}

// cmdServerList runs server list.
func cmdServerList(g *globals, stdout io.Writer) *cliError {
	dir, err := configDir()
	if err != nil {
		return errf(exitUsage, "Cannot open the settings folder: %s", err)
	}
	cfg, err := loadConfig(dir)
	if err != nil {
		return errf(exitUsage, "Cannot read the server list: %s", err)
	}
	if len(cfg.Servers) == 0 {
		return errf(exitUsage, "No server is set up. Run: holyarrs-cli server add <name> <address>")
	}
	if g.json {
		printJSON(stdout, cfg)
		return nil
	}
	var rows [][]string
	for _, name := range cfg.sortedNames() {
		entry := cfg.Servers[name]
		def := ""
		if cfg.Default == name {
			def = "yes"
		}
		rows = append(rows, []string{name, entry.URL, def, entry.Key})
	}
	printTable(stdout, []string{"Name", "Address", "Default", "Key"}, rows)
	return nil
}

// cmdServerUse runs server use <name>.
func cmdServerUse(args []string, g *globals, stdout io.Writer) *cliError {
	if len(args) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli server use <name>")
	}
	dir, err := configDir()
	if err != nil {
		return errf(exitUsage, "Cannot open the settings folder: %s", err)
	}
	cfg, err := loadConfig(dir)
	if err != nil {
		return errf(exitUsage, "Cannot read the server list: %s", err)
	}
	name := args[0]
	if _, ok := cfg.Servers[name]; !ok {
		return errf(exitUsage, "No server named %s is set up. Run: holyarrs-cli server list", name)
	}
	cfg.Default = name
	if err := saveConfig(dir, cfg); err != nil {
		return errf(exitUsage, "Cannot save the server list: %s", err)
	}
	fmt.Fprintf(stdout, "Default server is %s.\n", outText(name))
	return nil
}

// cmdServerRemove runs server remove <name>. It also deletes the stored key
// and the route cache.
func cmdServerRemove(args []string, g *globals, stdout, stderr io.Writer) *cliError {
	if len(args) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli server remove <name>")
	}
	dir, err := configDir()
	if err != nil {
		return errf(exitUsage, "Cannot open the settings folder: %s", err)
	}
	cfg, err := loadConfig(dir)
	if err != nil {
		return errf(exitUsage, "Cannot read the server list: %s", err)
	}
	name := args[0]
	entry, ok := cfg.Servers[name]
	if !ok {
		return errf(exitUsage, "No server named %s is set up. Run: holyarrs-cli server list", name)
	}
	delete(cfg.Servers, name)
	if cfg.Default == name {
		cfg.Default = ""
		if names := cfg.sortedNames(); len(names) > 0 {
			cfg.Default = names[0]
		}
	}
	if err := saveConfig(dir, cfg); err != nil {
		return errf(exitUsage, "Cannot save the server list: %s", err)
	}
	if cerr := deleteKey(entry.Key, name); cerr != nil {
		fmt.Fprintf(stderr, "%s\n", cerr.msg)
	}
	if err := os.Remove(cachePath(dir, name)); err != nil && !os.IsNotExist(err) {
		fmt.Fprintf(stderr, "Cannot remove the cache of %s: %s\n", name, err)
	}
	fmt.Fprintf(stdout, "Removed server %s.\n", outText(name))
	return nil
}
