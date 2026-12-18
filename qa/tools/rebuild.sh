#!/bin/sh
# Rebuild and (re)start the production server on 3101 for QA.
cd "$(dirname "$0")/../.."
npx next build > qa/build-latest.txt 2>&1 || { tail -30 qa/build-latest.txt; exit 1; }
tail -4 qa/build-latest.txt
