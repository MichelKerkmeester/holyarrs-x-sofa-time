#!/bin/bash
# Repeats the baseline steps that failed on a folder path with spaces.
cd /Users/Shared/holyarrs-baseline; O=/Users/Shared/holyarrs-baseline-logs; mkdir -p $O; : > $O/result
s(){ n=$1; shift; "$@" > $O/$n.log 2>&1; echo "$n $?" >> $O/result; }
s ci npm --prefix app/frontend ci --prefer-offline
s build npm --prefix app/frontend run build
s vitest npm --prefix app/frontend run test
cat $O/result
