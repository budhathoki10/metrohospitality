#!/bin/sh
# Stop whatever listens on 3101, rebuild, start the production server again (QA).
cd "$(dirname "$0")/../.."
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3101 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }" >/dev/null 2>&1
npx next build > qa/build-latest.txt 2>&1 || { tail -30 qa/build-latest.txt; exit 1; }
(npx next start -p 3101 > qa/prod-3101.log 2>&1 &)
sleep 5
curl -s -o /dev/null -w "server %{http_code}\n" http://localhost:3101
