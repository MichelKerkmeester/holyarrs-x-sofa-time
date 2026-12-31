package main

import (
	"strings"
	"testing"
)

// TestFind proves the find command reads the Library search and, without
// --kind, the plain-words search. With --kind it reads the Library search
// only, with the kind in the query.
func TestFind(t *testing.T) {
	t.Run("find without kind reads both searches", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "find", "example")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/library/search") != 1 {
			t.Fatal("the Library search was not read once")
		}
		if st.countPath("/api/v1/search") != 1 {
			t.Fatal("the plain-words search was not read once")
		}
	})
	t.Run("find with kind reads the Library search only", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "find", "example", "--kind", "movie")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/library/search") != 1 {
			t.Fatal("the Library search was not read once")
		}
		if st.countPath("/api/v1/search") != 0 {
			t.Fatal("the plain-words search was read with --kind")
		}
		// The kind goes into the query of the Library search.
		reqs := st.requestsTo("/api/v1/library/search")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "kind=movie") {
			t.Fatalf("query = %q, want kind=movie", reqs[0].Query)
		}
	})
	texts := []struct {
		name string
		args []string
		want []string
	}{
		{"people hits name the person and the titles", []string{"find", "casey", "--kind", "people"}, []string{"Casey Jones", "Library Hit (title 1), Second Hit (title 2)"}},
		{"album hits name the artist and the title id", []string{"find", "first", "--kind", "music"}, []string{"First Album", "The Example Band", "8"}},
		{"no hit says so and names the way to add", []string{"find", "none"}, []string{"Nothing found.", "holyarrs-cli add movie|show|artist <name>"}},
		{"no hit of a kind says so", []string{"find", "none", "--kind", "people"}, []string{"Nothing found."}},
		{"a plain name points to the lookup of add", []string{"find", "plain", "name"}, []string{"Library Hit", "holyarrs-cli add movie|show|artist <name>"}},
	}
	for _, c := range texts {
		t.Run(c.name, func(t *testing.T) {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", adminKey)
			code, out, errOut := runCLI(t, "", c.args...)
			if code != exitOK {
				t.Fatalf("code = %d, err %q", code, errOut)
			}
			for _, w := range c.want {
				if !strings.Contains(out, w) {
					t.Errorf("out misses %q: %q", w, out)
				}
			}
		})
	}
	t.Run("find with no words is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "find")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	t.Run("find with a bad kind is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "find", "example", "--kind", "book")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
}

// TestLibrary proves the library command reads the titles with brief=1, and
// the title command reads one title by its id.
func TestLibrary(t *testing.T) {
	t.Run("library reads the titles with brief=1", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "library")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "brief=1") {
			t.Fatalf("query = %q, want brief=1", reqs[0].Query)
		}
	})
	t.Run("library movies sends the kind filter", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "library", "movies")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "kind=movie") {
			t.Fatalf("query = %q, want kind=movie", reqs[0].Query)
		}
	})
	t.Run("library with a bad kind is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "library", "books")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	t.Run("title reads one title by id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "title", "5")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/titles/5") != 1 {
			t.Fatal("the title was not read once")
		}
	})
	t.Run("title with a missing id is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "title")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	t.Run("title with a wrong id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "title", "999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such Title") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
	// Repair: library prints a table, not raw JSON.
	t.Run("library prints a table with id, name, kind and state", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "library")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "ID") || !strings.Contains(out, "Name") || !strings.Contains(out, "State") {
			t.Fatalf("out = %q, want the table head", out)
		}
		if strings.Contains(out, `"titles"`) {
			t.Fatalf("out = %q, raw JSON was printed", out)
		}
	})
	// Repair: title prints the summary with versions.
	t.Run("title prints the summary with versions", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "title", "5")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"Name:", "Year:", "Kind:", "Folder:", "State:", "Version:", "pick rules"} {
			if !strings.Contains(out, want) {
				t.Fatalf("out = %q, want %q", out, want)
			}
		}
	})
	// Repair: a deleted title shows the removed state.
	t.Run("title of a removed title shows the removed state", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "title", "7")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Removed") {
			t.Fatalf("out = %q, want the removed state", out)
		}
	})
	// Repair: find prints tables, not raw JSON.
	t.Run("find prints tables for Library hits and outside titles", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "find", "example")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "In your Library:") {
			t.Fatalf("out = %q, want the Library heading", out)
		}
		if !strings.Contains(out, "To add:") {
			t.Fatalf("out = %q, want the outside heading", out)
		}
		if !strings.Contains(out, "tmdb:10378") {
			t.Fatalf("out = %q, want the add id", out)
		}
		if strings.Contains(out, `"titles"`) {
			t.Fatalf("out = %q, raw JSON was printed", out)
		}
	})
	// Repair: find with --json prints one object with library and search.
	t.Run("find with --json prints one object with both answers", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "find", "example", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"library"`) || !strings.Contains(out, `"search"`) {
			t.Fatalf("out = %q, want library and search keys", out)
		}
	})
	// Repair: a year of 0 is left out.
	t.Run("find leaves out a year of 0", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "find", "example")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if strings.Contains(out, "(0)") {
			t.Fatalf("out = %q, a year of 0 was printed", out)
		}
	})
}

// TestDropEmptyColumns proves that a column no row fills does not show. The
// brief Library list of the server sends no year.
func TestDropEmptyColumns(t *testing.T) {
	head, rows := dropEmptyColumns([]string{"ID", "Year", "State"}, [][]string{{"1", "", "wanted"}, {"2", "", ""}})
	if strings.Join(head, ",") != "ID,State" || strings.Join(rows[0], ",") != "1,wanted" || strings.Join(rows[1], ",") != "2," {
		t.Fatalf("head %v, rows %v", head, rows)
	}
}
