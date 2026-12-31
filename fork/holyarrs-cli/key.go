package main

import (
	"bufio"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"syscall"
)

// keychainService is the keychain service the keys stand under.
const keychainService = "holyarrs-cli"

// useKeychain says a new server stores its key in the macOS keychain. Every
// other system uses a file, and --key-file chooses the file everywhere. Tests
// flip it to reach both paths on one system.
var useKeychain = runtime.GOOS == "darwin"

// keyPattern is the shape of a HolyArrs API key.
var keyPattern = regexp.MustCompile(`^hak_[A-Za-z0-9_-]+$`)

// defaultKeyRef is where the key of a new server goes without --key-file.
func defaultKeyRef(dir, name string) string {
	if useKeychain {
		return "keychain"
	}
	return filepath.Join(dir, "keys", name)
}

// writeKey stores the key where keyRef says. The keychain write goes through
// the standard input of security -i, so the key never stands on a command
// line. A file is written with mode 0600 through a new file and a rename.
func writeKey(keyRef, name, key string) *cliError {
	if keyRef == "keychain" {
		return keychainWrite(name, key)
	}
	if err := os.MkdirAll(filepath.Dir(keyRef), 0o700); err != nil {
		return errf(exitUsage, "Cannot store the key: %s", err)
	}
	if err := writeFileAtomic(keyRef, []byte(key+"\n")); err != nil {
		return errf(exitUsage, "Cannot store the key: %s", err)
	}
	return nil
}

// keychainWrite stores the key through the standard input of security -i,
// so the key never stands on a command line. The add command with -U
// updates an existing item, so a failed write leaves the old key in place.
// After the write the item is read back: when it differs, the key was not
// stored.
func keychainWrite(name, key string) *cliError {
	cmd := exec.Command("security", "-i")
	cmd.Stdin = strings.NewReader("add-generic-password -U -s " + keychainService + " -a " + name + " -w " + key + "\n")
	out, err := cmd.CombinedOutput()
	if err != nil {
		return errf(exitUsage, "Cannot store the key in the keychain: %s. Run server add --key-file to keep the key in a file instead.", strings.TrimSpace(string(out)))
	}
	back, cerr := keychainRead(name)
	if cerr != nil || back != key {
		return errf(exitUsage, "The key was not stored in the keychain. Run server add --key-file to keep the key in a file instead.")
	}
	return nil
}

// readStoredKey returns the stored key. A failed keychain call never falls
// back to a file: the person chooses the file with server add --key-file.
func readStoredKey(keyRef, name string) (string, *cliError) {
	if keyRef == "keychain" {
		return keychainRead(name)
	}
	return fileRead(keyRef)
}

func keychainRead(name string) (string, *cliError) {
	cmd := exec.Command("security", "find-generic-password", "-s", keychainService, "-a", name, "-w")
	out, err := cmd.Output()
	if err != nil {
		return "", errf(exitUsage, "Cannot read the key from the keychain. Run: holyarrs-cli server add %s <address> --replace", name)
	}
	key := strings.TrimSpace(string(out))
	if key == "" {
		return "", errf(exitUsage, "The keychain holds no key for %s. Run: holyarrs-cli server add %s <address> --replace", name, name)
	}
	return key, nil
}

// fileRead reads a key file and refuses one that group or others can read.
func fileRead(path string) (string, *cliError) {
	st, err := os.Stat(path)
	if err != nil {
		return "", errf(exitUsage, "Cannot read the key file %s: %s", path, err)
	}
	if st.Mode().Perm()&0o044 != 0 {
		return "", errf(exitUsage, "Others can read %s. Run: chmod 600 %s", path, path)
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return "", errf(exitUsage, "Cannot read the key file %s: %s", path, err)
	}
	key := strings.TrimSpace(string(b))
	if key == "" {
		return "", errf(exitUsage, "The key file %s is empty. Run: holyarrs-cli server add <name> <address> --replace", path)
	}
	return key, nil
}

// deleteKey removes the stored key of a server. A file is removed only when
// it holds a HolyArrs key. Anything else is left in place, because it may
// not be ours.
func deleteKey(keyRef, name string) *cliError {
	if keyRef == "keychain" {
		if err := exec.Command("security", "delete-generic-password", "-s", keychainService, "-a", name).Run(); err != nil {
			return errf(exitUsage, "Cannot remove the key from the keychain: %s", err)
		}
		return nil
	}
	b, err := os.ReadFile(keyRef)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil
		}
		return errf(exitUsage, "Cannot read the key file %s: %s. It is left in place.", keyRef, err)
	}
	if !keyPattern.MatchString(strings.TrimSpace(string(b))) {
		return errf(exitUsage, "%s does not hold a HolyArrs key. It is left in place.", keyRef)
	}
	if err := os.Remove(keyRef); err != nil && !errors.Is(err, os.ErrNotExist) {
		return errf(exitUsage, "Cannot remove the key file %s: %s", keyRef, err)
	}
	return nil
}

// promptKey reads the key from a hidden prompt, or from standard input when
// it is not a terminal. Echo is turned off with stty, because the module
// takes no outside dependency. When the echo cannot be turned off the key is
// not read at all, so it never shows on a screen. A stop signal during the
// hidden read would leave the terminal without echo, so a watch restores it
// and leaves with exit 2.
func promptKey(stdin *os.File, stderr io.Writer) (string, *cliError) {
	if !isTerminal(stdin) {
		return readLine(stdin)
	}
	fmt.Fprintf(stderr, "Paste the API key (it stays hidden): ")
	if err := stty(stdin, "-echo"); err != nil {
		return "", errf(exitUsage, "Cannot hide the key input on this terminal. Pipe the key in instead, from a file with mode 600.")
	}
	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)
	stop := watchStopSignals(sig, func() {
		_ = stty(stdin, "echo")
		fmt.Fprintln(stderr)
	}, os.Exit)
	line, cerr := readLine(stdin)
	stop()
	signal.Stop(sig)
	// Echo goes back on whatever the read returned.
	_ = stty(stdin, "echo")
	fmt.Fprintln(stderr)
	if cerr != nil {
		return "", cerr
	}
	return line, nil
}

// watchStopSignals runs restore when a stop signal arrives on sig, then
// leaves through exit with the usage code. It returns a function that ends
// the watch.
func watchStopSignals(sig <-chan os.Signal, restore func(), exit func(int)) func() {
	done := make(chan struct{})
	go func() {
		select {
		case <-sig:
			restore()
			exit(exitUsage)
		case <-done:
		}
	}()
	return func() { close(done) }
}

func isTerminal(f *os.File) bool {
	st, err := f.Stat()
	return err == nil && st.Mode()&os.ModeCharDevice != 0
}

func stty(f *os.File, arg string) error {
	cmd := exec.Command("stty", arg)
	cmd.Stdin = f
	return cmd.Run()
}

func readLine(r io.Reader) (string, *cliError) {
	line, err := bufio.NewReader(r).ReadString('\n')
	if err != nil && line == "" {
		return "", errf(exitUsage, "No key was given.")
	}
	return strings.TrimSpace(line), nil
}
