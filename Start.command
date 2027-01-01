#!/bin/zsh
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18 이상이 필요합니다."
  read "?Return 키를 누르면 닫힙니다. "
  exit 1
fi
echo "브라우저에서 http://127.0.0.1:4173 을 여세요."
node server.js
