package main

import (
	"fmt"
	"io"
	"os"
	"strconv"
	"strings"
	"time"
)

// globals are the flags every command understands.
type globals struct {
	server     string
	json       bool
	timeout    time.Duration
	timeoutSet bool // --timeout was given, so it also limits --wait
	dryRun     bool
	yes        string
	wait       bool
	limit      int
	all        bool
	revealTo   string
}

const defaultTimeout = 60 * time.Second

func main() {
	os.Exit(run(os.Args[1:], os.Stdin, os.Stdout, os.Stderr))
}

// run executes one command and returns the exit code. A key on the command
// line is refused before anything is parsed or sent.
func run(args []string, stdin *os.File, stdout, stderr io.Writer) int {
	for _, a := range args {
		if strings.HasPrefix(a, "hak_") {
			cerr := errf(exitUsage, "A key never goes on the command line. Remove this key in My account and run server add.")
			printError(stderr, hasJSONFlag(args), cerr)
			return cerr.code
		}
	}
	g := &globals{timeout: defaultTimeout}
	rest, cerr := parseGlobals(args, g)
	if cerr != nil {
		printError(stderr, g.json, cerr)
		return cerr.code
	}
	// Every table of this run follows the flags. --all asks for a whole
	// list, so no table cuts its rows. --limit sets the same when a helper
	// puts it into the query of the call. Each run starts with no count
	// line printed and no total known.
	tableFull = g.all
	answerTotal = -1
	tableCutAnnounced = false
	if len(rest) == 0 {
		printHelp(stderr)
		return exitUsage
	}
	cmd, cargs := rest[0], rest[1:]
	// A command with marked rows checks its routes against the route list
	// of the server before it sends anything. A route the server lacks ends
	// with the missing route answer and exit 5, so a command of the fork
	// never breaks on a released server.
	if len(featureRows(cmd)) > 0 {
		dir, name, c, cerr := connect(g)
		if cerr != nil {
			printError(stderr, g.json, cerr)
			return cerr.code
		}
		spec, cerr := loadSpec(c, cachePath(dir, name), false, false, stderr)
		if cerr != nil {
			printError(stderr, g.json, cerr)
			return cerr.code
		}
		if cerr := missingFeatureRoute(featureRows(cmd), spec); cerr != nil {
			printError(stderr, g.json, cerr)
			return cerr.code
		}
	}
	switch cmd {
	case "server", "status", "routes", "route", "find", "library", "title", "add", "ask", "search-now", "delete":
		// None of these calls takes a limit. The other commands decide for
		// themselves, because only some of their calls do.
		if cerr := noLimitFlag(g); cerr != nil {
			printError(stderr, g.json, cerr)
			return cerr.code
		}
	}
	switch cmd {
	case "help", "--help", "-h":
		printHelp(stdout)
		return exitOK
	case "server":
		cerr = cmdServer(cargs, g, stdin, stdout, stderr)
	case "status":
		cerr = cmdStatus(g, stdout, stderr)
	case "routes":
		cerr = cmdRoutes(g, cargs, stdout, stderr)
	case "route":
		cerr = cmdRoute(g, cargs, stdout, stderr)
	case "api":
		cerr = cmdAPI(g, cargs, stdin, stdout, stderr)
	case "find":
		cerr = cmdFind(g, cargs, stdout, stderr)
	case "library":
		cerr = cmdLibrary(g, cargs, stdout, stderr)
	case "title":
		cerr = cmdTitle(g, cargs, stdout, stderr)
	case "add":
		cerr = cmdAdd(g, cargs, stdout, stderr)
	case "ask":
		cerr = cmdAsk(g, cargs, stdout, stderr)
	case "asks":
		cerr = cmdAsks(g, cargs, stdout, stderr)
	case "search-now":
		cerr = cmdSearchNow(g, cargs, stdout, stderr)
	case "delete":
		cerr = cmdDelete(g, cargs, stdout, stderr)
	case "downloads":
		cerr = cmdDownloads(g, cargs, stdout, stderr)
	case "calendar":
		cerr = cmdCalendar(g, cargs, stdout, stderr)
	case "history":
		cerr = cmdHistory(g, cargs, stdout, stderr)
	case "watched":
		cerr = cmdWatched(g, cargs, stdout, stderr)
	case "messages":
		cerr = cmdMessages(g, cargs, stdout, stderr)
	case "jobs":
		cerr = cmdJobs(g, cargs, stdout, stderr)
	case "health":
		cerr = cmdHealth(g, cargs, stdout, stderr)
	default:
		cerr = errf(exitUsage, "Unknown command %s. Run: holyarrs-cli help", cmd)
	}
	if cerr != nil {
		// A plan prints itself and ends with exit 10 without an error line.
		if cerr.msg != "" {
			printError(stderr, g.json, cerr)
		}
		return cerr.code
	}
	return exitOK
}

// hasJSONFlag says the raw arguments ask for JSON output.
func hasJSONFlag(args []string) bool {
	for _, a := range args {
		if a == "--json" {
			return true
		}
	}
	return false
}

// parseGlobals takes the global flags out of the arguments. Everything else
// stays in order for the command.
func parseGlobals(args []string, g *globals) ([]string, *cliError) {
	var rest []string
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--json":
			g.json = true
		case a == "--server":
			if i+1 >= len(args) {
				return nil, errf(exitUsage, "Flag --server needs a name.")
			}
			i++
			g.server = args[i]
		case strings.HasPrefix(a, "--server="):
			g.server = strings.TrimPrefix(a, "--server=")
		case a == "--timeout":
			if i+1 >= len(args) {
				return nil, errf(exitUsage, "Flag --timeout needs a number of seconds.")
			}
			i++
			d, cerr := parseTimeout(args[i])
			if cerr != nil {
				return nil, cerr
			}
			g.timeout = d
			g.timeoutSet = true
		case strings.HasPrefix(a, "--timeout="):
			d, cerr := parseTimeout(strings.TrimPrefix(a, "--timeout="))
			if cerr != nil {
				return nil, cerr
			}
			g.timeout = d
			g.timeoutSet = true
		case a == "--dry-run":
			g.dryRun = true
		case a == "--wait":
			g.wait = true
		case a == "--all":
			g.all = true
		case a == "--yes":
			if i+1 >= len(args) {
				return nil, errf(exitUsage, "Flag --yes needs a plan id.")
			}
			i++
			g.yes = args[i]
		case strings.HasPrefix(a, "--yes="):
			g.yes = strings.TrimPrefix(a, "--yes=")
		case a == "--limit":
			if i+1 >= len(args) {
				return nil, errf(exitUsage, "Flag --limit needs a number of rows.")
			}
			i++
			n, cerr := parseLimit(args[i])
			if cerr != nil {
				return nil, cerr
			}
			g.limit = n
		case strings.HasPrefix(a, "--limit="):
			n, cerr := parseLimit(strings.TrimPrefix(a, "--limit="))
			if cerr != nil {
				return nil, cerr
			}
			g.limit = n
		case a == "--reveal-to":
			if i+1 >= len(args) {
				return nil, errf(exitUsage, "Flag --reveal-to needs a file path.")
			}
			i++
			g.revealTo = args[i]
		case strings.HasPrefix(a, "--reveal-to="):
			g.revealTo = strings.TrimPrefix(a, "--reveal-to=")
		default:
			rest = append(rest, a)
		}
	}
	return rest, nil
}

// parseLimit reads the --limit value: a number of rows from 1 to 100000.
func parseLimit(s string) (int, *cliError) {
	n, err := strconv.Atoi(s)
	if err != nil || n < 1 || n > 100000 {
		return 0, errf(exitUsage, "Flag --limit needs a number of rows from 1 to 100000.")
	}
	return n, nil
}

func parseTimeout(s string) (time.Duration, *cliError) {
	n, err := strconv.Atoi(s)
	if err != nil || n < 1 || n > 3600 {
		return 0, errf(exitUsage, "Flag --timeout needs a number of seconds from 1 to 3600.")
	}
	return time.Duration(n) * time.Second, nil
}

// connect resolves the server a command works with and returns a client for
// it, with the settings folder and the server name beside it.
func connect(g *globals) (string, string, *client, *cliError) {
	dir, err := configDir()
	if err != nil {
		return "", "", nil, errf(exitUsage, "Cannot open the settings folder: %s", err)
	}
	cfg, err := loadConfig(dir)
	if err != nil {
		return "", "", nil, errf(exitUsage, "Cannot read the server list: %s", err)
	}
	name, entry, cerr := cfg.pickServer(g.server)
	if cerr != nil {
		return "", "", nil, cerr
	}
	key, cerr := readStoredKey(entry.Key, name)
	if cerr != nil {
		return "", "", nil, cerr
	}
	c, cerr := newClient(entry.URL, key, g.timeout)
	if cerr != nil {
		return "", "", nil, cerr
	}
	return dir, name, c, nil
}

func printHelp(w io.Writer) {
	fmt.Fprint(w, `holyarrs-cli adds a server with a hidden key, shows who the key is, lists the
routes of that server and calls its routes. Reads run at once. Risky writes
print a plan and change nothing until the same command runs with --yes <id>.

Usage: holyarrs-cli <command> [arguments] [flags]

Commands:
  server add <name> <address> [--key-file [path]] [--replace]  add a server and store its key
  server list                                                  list the servers
  server use <name>                                            make a server the default
  server remove <name>                                         remove a server, its key and its cache
  status                                                       who the key is, rights, version and health
  routes [words] [--refresh]                                   list the routes that match all words
  route <METHOD> <path> [--refresh]                            describe one route
  api <METHOD> <path> [-q name=value]...                       call a route
      [--body <json> | --body-file <file> | --upload <file>]
      [--content-type <type>] [--out <file>]
  find <words> [--kind movie|show|music|people]                search the Library and beyond
  library [movies|shows|artists]                               list the Library
  title <id>                                                   show one title
  add movie <id|name> [--folder <id>] [--pick-rules <id>] [--search|--no-search] [--keep-up]
  add show <id|name> [--folder <id>] [--pick-rules <id>] [--search|--no-search] [--keep-up]
      [--seasons all|future|latest|pilot|none] [--new-seasons all|none]
  add artist <id|name> [--folder <id>] [--pick-rules <id>] [--keep-up]
                                                               add a title, or list choices for a name
  ask movie|show|artist <id> [--seasons 1,2]                   ask for a title (seasons for a show only)
  asks [--state <s>] [--mine]                                  list requests
  asks approve <id> [--note <text>]                            approve a request, after the yes
  asks turn-down <id> [--note <text>]                          turn down a request, after the yes
  search-now <title id> [--season n] [--wait]                  search for a title now
  delete <title id> [--files] [--never-add] [--season <n>]     delete a title, after the plan and the yes
  downloads                                                    list the download queue
  downloads pause|resume <id>|all                              pause or resume, at once
  downloads remove <id> [--files] [--turn-down] [--search-again]
                                                               remove a download, after the plan and the yes
  calendar [--days <n>] [--from <date>] [--to <date>]           list what airs, in the local time zone
  history [--title <text|id>] [--kind <k>] [--from <date>] [--to <date>]
                                                               list what happened, in the local time zone
  watched                                                      list what you watched, with title names
  messages                                                     list your messages, unread first
  messages read                                                mark all messages read, at once
  jobs [<id>] [--active]                                       list jobs, or the ones running now
  health [--disks]                                             list the health checks, or the disk space
  health run                                                   run the health checks, after the plan and the yes

Global flags:
  --server <name>      work with that server instead of the default
  --json               print answers as JSON, errors as one JSON object
  --timeout <seconds>  give up a call after that many seconds (default 60)
  --dry-run            show what a call would send and send no change
  --yes <id>           run the plan with that id after the person said yes
  --wait               wait for the jobs an answer queues (default limit 10 minutes)
  --limit <rows>       rows to ask for, for api, asks, history, jobs and messages
  --all                page a list with offset until it is whole (at most 10000 rows)
  --reveal-to <file>   write the full answer, secrets included, to a new file

A table prints at most 20 rows. With --all or --limit it prints every row
that comes, and without them its last line names the flags that show more.

The key is read from a hidden prompt or from standard input, never from an
argument. A body with a password, key, token or secret field is read from
--body-file, never from --body.
`)
}
