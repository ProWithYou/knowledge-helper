#!/bin/zsh
cd "${0:A:h}" || exit 1
NODE_BIN="${1:-/opt/homebrew/bin/node}"
while true; do
  if /usr/bin/curl -fsS --max-time 5 http://127.0.0.1:4173/ > /dev/null 2>&1; then
    /bin/sleep 15
  else
    /bin/sleep 3
    if ! /usr/bin/curl -fsS --max-time 5 http://127.0.0.1:4173/ > /dev/null 2>&1; then
      "$NODE_BIN" server.js
      /bin/sleep 3
    fi
  fi
done
