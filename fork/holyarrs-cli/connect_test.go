package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
	"time"
)

func TestConfig(t *testing.T) {
	t.Run("settings folder comes from the environment", func(t *testing.T) {
		dir := testEnv(t)
		got, err := configDir()
		if err != nil {
			t.Fatal(err)
		}
		if got != dir {
			t.Fatalf("configDir = %q, want %q", got, dir)
		}
	})
	t.Run("settings folder defaults to the home folder", func(t *testing.T) {
		home := t.TempDir()
		t.Setenv(configEnv, "")
		t.Setenv("HOME", home)
		got, err := configDir()
		if err != nil {
			t.Fatal(err)
		}
		want := filepath.Join(home, ".config", "holyarrs-cli")
		if got != want {
			t.Fatalf("configDir = %q, want %q", got, want)
		}
	})
	t.Run("server list round trip keeps mode 0600", func(t *testing.T) {
		dir := testEnv(t)
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: "http://nas:8787", Key: "keychain"},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		st, err := os.Stat(filepath.Join(dir, "servers.json"))
		if err != nil {
			t.Fatal(err)
		}
		if st.Mode().Perm() != 0o600 {
			t.Fatalf("servers.json mode = %o, want 600", st.Mode().Perm())
		}
		back, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if back.Default != "home" || back.Servers["home"].URL != "http://nas:8787" {
			t.Fatalf("round trip gave %+v", back)
		}
		// The saved file never holds a key value.
		if strings.Contains(readFile(t, filepath.Join(dir, "servers.json")), "hak_") {
			t.Fatal("servers.json holds a key text")
		}
	})
	t.Run("missing server list means no servers", func(t *testing.T) {
		dir := testEnv(t)
		cfg, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if len(cfg.Servers) != 0 {
			t.Fatalf("expected no servers, got %v", cfg.Servers)
		}
	})
	t.Run("broken server list is an error", func(t *testing.T) {
		dir := testEnv(t)
		if err := os.WriteFile(filepath.Join(dir, "servers.json"), []byte("{broken"), 0o600); err != nil {
			t.Fatal(err)
		}
		if _, err := loadConfig(dir); err == nil {
			t.Fatal("expected an error for a broken servers.json")
		}
	})
	t.Run("picking a server follows flag, environment, default", func(t *testing.T) {
		dir := testEnv(t)
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: "http://a", Key: "keychain"},
			"work": {URL: "http://b", Key: "keychain"},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		back, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		name, _, cerr := back.pickServer("")
		if cerr != nil || name != "home" {
			t.Fatalf("default pick = %q, %v", name, cerr)
		}
		t.Setenv(serverEnv, "work")
		name, _, cerr = back.pickServer("")
		if cerr != nil || name != "work" {
			t.Fatalf("env pick = %q, %v", name, cerr)
		}
		name, _, cerr = back.pickServer("home")
		if cerr != nil || name != "home" {
			t.Fatalf("flag pick = %q, %v", name, cerr)
		}
		if _, _, cerr := back.pickServer("nope"); cerr == nil || cerr.code != exitUsage {
			t.Fatalf("unknown server: %v", cerr)
		}
	})
	t.Run("no server at all says how to add one", func(t *testing.T) {
		testEnv(t)
		cfg := &config{Servers: map[string]serverEntry{}}
		_, _, cerr := cfg.pickServer("")
		if cerr == nil || cerr.code != exitUsage {
			t.Fatalf("expected usage error, got %v", cerr)
		}
		if !strings.Contains(cerr.msg, "No server is set up. Run: holyarrs-cli server add <name> <address>") {
			t.Fatalf("unexpected text: %q", cerr.msg)
		}
	})
	t.Run("server names stay safe as file names", func(t *testing.T) {
		good := []string{"home", "my.server-1", "a_b"}
		bad := []string{"", "../x", "a/b", ".hidden", "with space", strings.Repeat("x", 65)}
		for _, n := range good {
			if !validName(n) {
				t.Errorf("name %q should be valid", n)
			}
		}
		for _, n := range bad {
			if validName(n) {
				t.Errorf("name %q should be refused", n)
			}
		}
	})
}

func TestKeyStore(t *testing.T) {
	t.Run("keychain write takes the key from standard input", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		testEnv(t)
		code, out, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url())
		if code != 0 {
			t.Fatalf("add: code %d, out %q, err %q", code, out, errOut)
		}
		if !strings.Contains(out, "The key is in the keychain.") {
			t.Fatalf("unexpected output: %q", out)
		}
		argv := readFile(t, filepath.Join(rec, "argv.txt"))
		if strings.Contains(argv, "hak_") {
			t.Fatalf("the key stood on a command line: %q", argv)
		}
		if _, err := os.Stat(filepath.Join(rec, "leak.txt")); err == nil {
			t.Fatal("the stand-in saw a key in its arguments")
		}
		stdin := readFile(t, filepath.Join(rec, "stdin.txt"))
		if !strings.Contains(stdin, readKey) {
			t.Fatalf("the key did not go through standard input: %q", stdin)
		}
		// The entry names the keychain, not a file.
		cfg, err := loadConfig(os.Getenv(configEnv))
		if err != nil {
			t.Fatal(err)
		}
		if cfg.Servers["home"].Key != "keychain" {
			t.Fatalf("entry key = %q", cfg.Servers["home"].Key)
		}
	})
	t.Run("keychain read returns the stored key", func(t *testing.T) {
		installSecurityStandin(t)
		st := newStandin(t)
		testEnv(t)
		code, _, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url())
		if code != 0 {
			t.Fatalf("add: code %d, err %q", code, errOut)
		}
		before := st.countRequests()
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("status: code %d, out %q, err %q", code, out, errOut)
		}
		if !strings.Contains(out, "Ada Example") {
			t.Fatalf("status did not use the stored key: %q", out)
		}
		if st.countRequests() <= before {
			t.Fatal("status sent no request")
		}
	})
	t.Run("a failed keychain call never falls back to a file", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		dir := testEnv(t)
		code, _, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url())
		if code != 0 {
			t.Fatalf("add: code %d, err %q", code, errOut)
		}
		// The keychain now refuses every read.
		if err := os.WriteFile(filepath.Join(rec, "fail"), nil, 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut = runCLI(t, "", "status")
		if code == 0 {
			t.Fatalf("status worked without a key: %q", errOut)
		}
		if !strings.Contains(errOut, "keychain") {
			t.Fatalf("unexpected error: %q", errOut)
		}
		// No key file appeared as a fallback.
		if _, err := os.Stat(filepath.Join(dir, "keys")); !os.IsNotExist(err) {
			t.Fatal("a key file appeared after the keychain failed")
		}
	})
	t.Run("file store writes mode 0600 and reads it back", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		code, out, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url())
		if code != 0 {
			t.Fatalf("add: code %d, out %q, err %q", code, out, errOut)
		}
		keyFile := filepath.Join(dir, "keys", "home")
		st2, err := os.Stat(keyFile)
		if err != nil {
			t.Fatal(err)
		}
		if st2.Mode().Perm() != 0o600 {
			t.Fatalf("key file mode = %o, want 600", st2.Mode().Perm())
		}
		if strings.TrimSpace(readFile(t, keyFile)) != readKey {
			t.Fatal("key file holds the wrong value")
		}
		cfg, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if cfg.Servers["home"].Key != keyFile {
			t.Fatalf("entry key = %q, want %q", cfg.Servers["home"].Key, keyFile)
		}
		code, out, errOut = runCLI(t, "", "status")
		if code != 0 || !strings.Contains(out, "Ada Example") {
			t.Fatalf("status with file key: code %d, out %q, err %q", code, out, errOut)
		}
	})
	t.Run("a key file that others can read is refused", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.Chmod(keyFile, 0o644); err != nil {
			t.Fatal(err)
		}
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", "status")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		want := "Others can read " + keyFile + ". Run: chmod 600 " + keyFile
		if !strings.Contains(errOut, want) {
			t.Fatalf("error = %q, want it to contain %q", errOut, want)
		}
		if st.countRequests() != before {
			t.Fatal("a request went out although the key file was refused")
		}
	})
	t.Run("key file with group read is refused too", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.Chmod(keyFile, 0o640); err != nil {
			t.Fatal(err)
		}
		code, _, _ := runCLI(t, "", "status")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	t.Run("remove deletes the stored key file", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "server", "remove", "home")
		if code != 0 {
			t.Fatalf("remove: code %d, out %q, err %q", code, out, errOut)
		}
		if _, err := os.Stat(keyFile); !os.IsNotExist(err) {
			t.Fatal("the key file is still there")
		}
		cfg, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if len(cfg.Servers) != 0 {
			t.Fatalf("servers left: %v", cfg.Servers)
		}
	})
	t.Run("a failed keychain write leaves the old key in place", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		dir := testEnv(t)
		// The server starts with its key in the keychain, set up by hand.
		if err := os.WriteFile(filepath.Join(rec, "item-home"), []byte(readKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: st.url(), Key: "keychain"},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		// The keychain now refuses every write.
		if err := os.WriteFile(filepath.Join(rec, "failwrite"), nil, 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--replace")
		if code == 0 {
			t.Fatalf("replace worked although the keychain refuses writes: %q", errOut)
		}
		// The old key is still there and still works.
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("status after the failed write: code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Ada Example") {
			t.Fatalf("the old key is gone: %q", out)
		}
	})
	t.Run("a keychain write that reads back different says the key was not stored", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		testEnv(t)
		// The stand-in stores a changed value.
		if err := os.WriteFile(filepath.Join(rec, "alter"), nil, 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url())
		if code == 0 {
			t.Fatalf("add worked although the keychain altered the key: %q", errOut)
		}
		if !strings.Contains(errOut, "not stored") {
			t.Fatalf("error = %q", errOut)
		}
		if strings.Contains(errOut, readKey) {
			t.Fatal("the key stood in the message")
		}
		if _, err := os.Stat(filepath.Join(os.Getenv(configEnv), "servers.json")); !os.IsNotExist(err) {
			t.Fatal("a server was saved")
		}
	})
}

func TestPromptStopSignal(t *testing.T) {
	t.Run("a stop signal restores the echo and exits 2", func(t *testing.T) {
		for _, sig := range []os.Signal{os.Interrupt, syscall.SIGTERM} {
			ch := make(chan os.Signal, 1)
			restored := make(chan string, 1)
			exited := make(chan int, 1)
			stop := watchStopSignals(ch, func() { restored <- "echo" }, func(code int) { exited <- code })
			ch <- sig
			select {
			case <-restored:
			case <-time.After(5 * time.Second):
				t.Fatalf("signal %v: the echo was not restored", sig)
			}
			select {
			case code := <-exited:
				if code != exitUsage {
					t.Fatalf("signal %v: exit code = %d, want %d", sig, code, exitUsage)
				}
			case <-time.After(5 * time.Second):
				t.Fatalf("signal %v: the program did not exit", sig)
			}
			stop()
		}
	})
}

func TestKeyOnCommandLine(t *testing.T) {
	cases := [][]string{
		{"status", "hak_abc123"},
		{"api", "GET", "/api/v1/titles", "hak_abc123"},
		{"server", "add", "home", "http://127.0.0.1:1", "hak_abc123"},
		{"--server", "hak_abc123", "status"},
		{"routes", "hak_abc123"},
		{"route", "GET", "hak_abc123"},
	}
	for _, args := range cases {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", args...)
		if code != exitUsage {
			t.Errorf("args %v: code = %d, want %d", args, code, exitUsage)
			continue
		}
		want := "A key never goes on the command line. Remove this key in My account and run server add."
		if !strings.Contains(errOut, want) {
			t.Errorf("args %v: error = %q", args, errOut)
		}
		if strings.Contains(errOut, "hak_abc123") {
			t.Errorf("args %v: the key text was printed", args)
		}
		if st.countRequests() != before {
			t.Errorf("args %v: a request went out", args)
		}
	}
	t.Run("the refusal answers as JSON with --json", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", "status", "hak_abc123", "--json")
		if code != exitUsage {
			t.Fatalf("code = %d", code)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(strings.TrimSpace(errOut)), &m); err != nil {
			t.Fatalf("error is not JSON: %q", errOut)
		}
		if m["exit"].(float64) != float64(exitUsage) {
			t.Fatalf("json error = %v", m)
		}
		if strings.Contains(errOut, "hak_abc123") {
			t.Fatal("the key text was printed")
		}
		if st.countRequests() != before {
			t.Fatal("a request went out")
		}
	})
}

func TestNoRedirect(t *testing.T) {
	t.Run("a redirect is refused and the other host gets nothing", func(t *testing.T) {
		other := newStandin(t)
		st := newStandin(t)
		st.redirectTo = other.url()
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/old")
		if code != exitUnreachable {
			t.Fatalf("code = %d, want %d (err %q)", code, exitUnreachable, errOut)
		}
		want := "The server points to " + other.url() + "/landing. Add the server with that address."
		if !strings.Contains(errOut, want) {
			t.Fatalf("error = %q, want it to contain %q", errOut, want)
		}
		if other.countRequests() != 0 {
			t.Fatalf("the other host got %d requests", other.countRequests())
		}
		// The key went to the configured host only.
		reqs := st.requestsTo("/api/v1/old")
		if len(reqs) != 1 || reqs[0].Key != readKey {
			t.Fatalf("requests to the old route: %+v", reqs)
		}
	})
	t.Run("the redirect error answers as JSON with --json", func(t *testing.T) {
		other := newStandin(t)
		st := newStandin(t)
		st.redirectTo = other.url()
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/old", "--json")
		if code != exitUnreachable {
			t.Fatalf("code = %d", code)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(strings.TrimSpace(errOut)), &m); err != nil {
			t.Fatalf("error is not JSON: %q", errOut)
		}
		if m["exit"].(float64) != float64(exitUnreachable) {
			t.Fatalf("json error = %v", m)
		}
		if other.countRequests() != 0 {
			t.Fatal("the other host got a request")
		}
	})
}

func TestServerAdd(t *testing.T) {
	t.Run("adds a server after ping and who am I", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		code, out, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != 0 {
			t.Fatalf("code %d, out %q, err %q", code, out, errOut)
		}
		want := "Added server home at " + st.url() + ". The key is in " + keyFile + "."
		if !strings.Contains(out, want) {
			t.Fatalf("out = %q, want it to contain %q", out, want)
		}
		// Ping ran without the key, who am I with it, in that order.
		pings := st.requestsTo("/ping")
		if len(pings) != 1 {
			t.Fatalf("pings: %+v", pings)
		}
		if pings[0].Key != "" {
			t.Fatal("the key went out on the ping")
		}
		me := st.requestsTo("/api/v1/auth/me")
		if len(me) != 1 || me[0].Key != readKey {
			t.Fatalf("auth/me requests: %+v", me)
		}
		// The first server becomes the default.
		cfg, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if cfg.Default != "home" {
			t.Fatalf("default = %q", cfg.Default)
		}
		if cfg.Servers["home"].URL != st.url() {
			t.Fatalf("entry = %+v", cfg.Servers["home"])
		}
	})
	t.Run("a key without the hak prefix saves and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		code, _, errOut := runCLI(t, "not-a-key\n", "server", "add", "home", st.url(), "--key-file", filepath.Join(dir, "keys", "home"))
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "starts with hak_") {
			t.Fatalf("error = %q", errOut)
		}
		if st.countRequests() != 0 {
			t.Fatal("a request went out for a malformed key")
		}
		if _, err := os.Stat(filepath.Join(dir, "servers.json")); !os.IsNotExist(err) {
			t.Fatal("a server was saved")
		}
	})
	t.Run("a key the server refuses saves nothing", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		code, _, errOut := runCLI(t, wrongKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != exitKeyRefused {
			t.Fatalf("code = %d, want %d (err %q)", code, exitKeyRefused, errOut)
		}
		if !strings.Contains(errOut, "The server did not accept the key.") {
			t.Fatalf("error = %q", errOut)
		}
		if _, err := os.Stat(filepath.Join(dir, "servers.json")); !os.IsNotExist(err) {
			t.Fatal("a server was saved")
		}
		if _, err := os.Stat(keyFile); !os.IsNotExist(err) {
			t.Fatal("a key was stored")
		}
	})
	t.Run("an existing name needs --replace", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "A server named home exists. Add --replace to change it.") {
			t.Fatalf("error = %q", errOut)
		}
		code, _, errOut = runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile, "--replace")
		if code != 0 {
			t.Fatalf("replace: code %d, err %q", code, errOut)
		}
	})
	t.Run("a second server does not become the default", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		addServer(t, st, "work", adminKey)
		cfg, err := loadConfig(dir)
		if err != nil {
			t.Fatal(err)
		}
		if cfg.Default != "home" {
			t.Fatalf("default = %q", cfg.Default)
		}
	})
	t.Run("use and list and remove work", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		addServer(t, st, "work", adminKey)
		code, out, _ := runCLI(t, "", "server", "list")
		if code != 0 || !strings.Contains(out, "home") || !strings.Contains(out, "work") {
			t.Fatalf("list: code %d, out %q", code, out)
		}
		code, _, errOut := runCLI(t, "", "server", "use", "work")
		if code != 0 {
			t.Fatalf("use: code %d, err %q", code, errOut)
		}
		code, out, _ = runCLI(t, "", "status")
		if code != 0 || !strings.Contains(out, "Root Example") {
			t.Fatalf("status after use: code %d, out %q", code, out)
		}
		code, _, errOut = runCLI(t, "", "server", "remove", "work")
		if code != 0 {
			t.Fatalf("remove: code %d, err %q", code, errOut)
		}
		// The default moved to the remaining server.
		code, out, _ = runCLI(t, "", "status")
		if code != 0 || !strings.Contains(out, "Ada Example") {
			t.Fatalf("status after remove: code %d, out %q", code, out)
		}
	})
	t.Run("a bad address is refused before anything is sent", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		for _, addr := range []string{"ftp://nas", "http://user:pw@nas", "nas", "http://nas?x=1"} {
			code, _, _ := runCLI(t, readKey+"\n", "server", "add", "home", addr)
			if code != exitUsage {
				t.Errorf("address %q: code = %d, want %d", addr, code, exitUsage)
			}
		}
		if st.countRequests() != 0 {
			t.Fatal("a request went out")
		}
	})
	t.Run("an unreachable address ends with exit 8", func(t *testing.T) {
		testEnv(t)
		// Port 1 on loopback refuses connections.
		code, _, errOut := runCLI(t, readKey+"\n", "server", "add", "home", "http://127.0.0.1:1", "--timeout", "2")
		if code != exitUnreachable {
			t.Fatalf("code = %d, want %d", code, exitUnreachable)
		}
		if !strings.Contains(errOut, "Cannot reach http://127.0.0.1:1") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("the plain http warning fires only off the own network", func(t *testing.T) {
		if w := plainHTTPWarn("http://example.com"); w == "" {
			t.Fatal("no warning for a public http address")
		}
		for _, addr := range []string{"http://127.0.0.1:8787", "http://10.0.0.5", "http://nas", "http://nas.local", "https://example.com"} {
			if w := plainHTTPWarn(addr); w != "" {
				t.Errorf("warning for %q: %q", addr, w)
			}
		}
	})
	t.Run("list without servers says how to add one", func(t *testing.T) {
		testEnv(t)
		code, _, errOut := runCLI(t, "", "server", "list")
		if code != exitUsage {
			t.Fatalf("code = %d", code)
		}
		if !strings.Contains(errOut, "No server is set up. Run: holyarrs-cli server add <name> <address>") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("replace removes the old key copy only after the settings are saved", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		dir := testEnv(t)
		// The server starts with its key in the keychain, set up by hand.
		if err := os.WriteFile(filepath.Join(rec, "item-home"), []byte(readKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: st.url(), Key: "keychain"},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		// The key moves from the keychain to a file.
		keyFile := filepath.Join(dir, "keys", "home")
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile, "--replace")
		if code != 0 {
			t.Fatalf("replace: code %d, err %q", code, errOut)
		}
		// The new key works from the file.
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 || !strings.Contains(out, "Root Example") {
			t.Fatalf("status: code %d, out %q, err %q", code, out, errOut)
		}
		// The old keychain copy is gone.
		if _, err := os.Stat(filepath.Join(rec, "item-home")); !os.IsNotExist(err) {
			t.Fatal("the old keychain item is still there")
		}
	})
	t.Run("a failed save leaves the old key in place and working", func(t *testing.T) {
		rec := installSecurityStandin(t)
		st := newStandin(t)
		dir := testEnv(t)
		// The server starts with its key in the keychain, set up by hand.
		if err := os.WriteFile(filepath.Join(rec, "item-home"), []byte(readKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: st.url(), Key: "keychain"},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		// The settings folder becomes read-only, so the save fails.
		if err := os.Chmod(dir, 0o500); err != nil {
			t.Fatal(err)
		}
		defer os.Chmod(dir, 0o700)
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--replace")
		if code == 0 {
			t.Fatalf("replace worked although the save cannot work: %q", errOut)
		}
		// The old key is still in the keychain and still works.
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("status after the failed save: code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Ada Example") {
			t.Fatalf("the old key is gone: %q", out)
		}
	})
	t.Run("replace with a new address removes the route cache", func(t *testing.T) {
		forceFileStore(t)
		st1 := newStandin(t)
		st2 := newStandin(t)
		dir := testEnv(t)
		addServer(t, st1, "home", readKey)
		code, _, errOut := runCLI(t, "", "routes")
		if code != 0 {
			t.Fatalf("routes: code %d, err %q", code, errOut)
		}
		cache := cachePath(dir, "home")
		if _, err := os.Stat(cache); err != nil {
			t.Fatal("no cache was written")
		}
		code, _, errOut = runCLI(t, adminKey+"\n", "server", "add", "home", st2.url(), "--replace")
		if code != 0 {
			t.Fatalf("replace: code %d, err %q", code, errOut)
		}
		if _, err := os.Stat(cache); !os.IsNotExist(err) {
			t.Fatal("the route cache of the old address is still there")
		}
		// The routes now come from the new server.
		code, _, errOut = runCLI(t, "", "routes")
		if code != 0 {
			t.Fatalf("routes after replace: code %d, err %q", code, errOut)
		}
		if st2.countPath("/api/v1/openapi.json") == 0 {
			t.Fatal("the new server was not asked for its route list")
		}
	})
	t.Run("a key file path that holds no key is refused", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.MkdirAll(filepath.Dir(keyFile), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte("not a key\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		before := st.countRequests()
		code, _, errOut := runCLI(t, readKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "does not hold a HolyArrs key") {
			t.Fatalf("error = %q", errOut)
		}
		if st.countRequests() != before {
			t.Fatal("a request went out")
		}
		if strings.TrimSpace(readFile(t, keyFile)) != "not a key" {
			t.Fatal("the file was overwritten")
		}
	})
	t.Run("a key file path that holds a key is overwritten", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.MkdirAll(filepath.Dir(keyFile), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte(readKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.TrimSpace(readFile(t, keyFile)) != adminKey {
			t.Fatal("the key file was not updated")
		}
	})
	t.Run("remove leaves a file that holds no key", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		// The file no longer holds a key.
		if err := os.WriteFile(keyFile, []byte("something else\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "server", "remove", "home")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(errOut, "does not hold a HolyArrs key") {
			t.Fatalf("error = %q", errOut)
		}
		if _, err := os.Stat(keyFile); err != nil {
			t.Fatal("the file was deleted")
		}
	})
	t.Run("a key file is written through a new file and a rename", func(t *testing.T) {
		forceFileStore(t)
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.MkdirAll(filepath.Dir(keyFile), 0o700); err != nil {
			t.Fatal(err)
		}
		// The file already holds a key, and a hard link shows whether
		// the write replaces the file or changes it in place.
		if err := os.WriteFile(keyFile, []byte(readKey+"\n"), 0o644); err != nil {
			t.Fatal(err)
		}
		link := filepath.Join(dir, "keys", "link")
		if err := os.Link(keyFile, link); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, adminKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if got := readFile(t, link); got != readKey+"\n" {
			t.Fatalf("the write changed the old file in place: %q", got)
		}
		if strings.TrimSpace(readFile(t, keyFile)) != adminKey {
			t.Fatal("the key file holds the wrong value")
		}
		st2, err := os.Stat(keyFile)
		if err != nil {
			t.Fatal(err)
		}
		if st2.Mode().Perm() != 0o600 {
			t.Fatalf("key file mode = %o, want 600", st2.Mode().Perm())
		}
	})
}
