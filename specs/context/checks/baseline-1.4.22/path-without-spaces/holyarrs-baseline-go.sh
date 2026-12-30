#!/bin/bash
# Repeats the Go packages that failed or ran out of time, with the 25 minute limit HolyArrs names in docs/dev/testing.md.
cd /Users/Shared/holyarrs-baseline; O=/Users/Shared/holyarrs-baseline-logs; P=./app/backend
go test -timeout 25m -p 6 $P/cmd/holyarrs $P/internal/accounts $P/internal/core/webserver $P/internal/downloads $P/internal/health $P/internal/importer $P/internal/library $P/internal/sources > $O/gotest.log 2>&1
echo "gotest-rest $?" >> $O/result; grep -E "^(ok|FAIL|--- FAIL|panic)" $O/gotest.log; cat $O/result
