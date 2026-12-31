package main

import "testing"

func TestHealthText(t *testing.T) {
	for _, c := range []struct {
		health, worst string
		checks        int
		want          string
	}{
		{"ok", "ok", 8, "ok (8 checks)"},
		{"ok", "error", 8, "needs a look (8 checks, worst error)"},
		{"ok", "warning", 3, "needs a look (3 checks, worst warning)"},
		{"not ok", "ok", 8, "not ok (8 checks)"},
		{"ok", "", 0, "ok"},
	} {
		if got := healthText(c.health, c.worst, c.checks); got != c.want {
			t.Errorf("healthText(%q, %q, %d) = %q, want %q", c.health, c.worst, c.checks, got, c.want)
		}
	}
}
