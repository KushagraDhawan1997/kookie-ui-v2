#!/bin/zsh
# Runs the docs site on :1403 in dev mode (hot reload), under a memory cap.
# Dev mode once grew to 13-20 GB, so this checks the server's footprint every 15s
# and restarts it when it passes the cap. Stop it with: kill $(cat eval/screens/.docs-dev-guard.pid)
here=${0:A:h}
docs=${here:h:h}/apps/docs
cap_mb=4096
echo $$ > $here/.docs-dev-guard.pid
log() { echo "$(date '+%H:%M:%S') $*" >> $here/.docs-server.log; }
server=""
stop_server() {
  [[ -n $server ]] || return
  pkill -TERM -P $server 2>/dev/null; kill -TERM $server 2>/dev/null; sleep 3
  pkill -KILL -P $server 2>/dev/null; kill -KILL $server 2>/dev/null
  server=""
}
trap 'stop_server; exit 0' TERM INT
start_server() {
  (cd $docs && NODE_OPTIONS=--max-old-space-size=4096 NEXT_PUBLIC_KOOKIE_SCRATCH=1 KOOKIE_SCRATCH=1 exec node_modules/.bin/next dev --port 1403) >> $here/.docs-server.out 2>&1 &
  server=$!
  echo $server > $here/.docs-server.pid
  log "started next dev, pid $server"
}
footprint_mb() {
  local total=0 p c mb
  for p in $server $(pgrep -P $server) $(for c in $(pgrep -P $server); do pgrep -P $c; done); do
    mb=$(footprint $p 2>/dev/null | awk '/phys_footprint:/ {v=$2; u=$3; if (u=="GB") v*=1024; if (u=="KB") v/=1024; print int(v); exit}')
    total=$(( total + ${mb:-0} ))
  done
  echo $total
}
start_server
while true; do
  sleep 15
  if ! kill -0 $server 2>/dev/null; then log "server exited, restarting"; start_server; continue; fi
  mb=$(footprint_mb)
  if (( mb > cap_mb )); then log "footprint ${mb} MB over ${cap_mb}, restarting"; stop_server; start_server; fi
done
