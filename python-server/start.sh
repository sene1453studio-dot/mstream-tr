#!/bin/sh
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 bulunamadi. Lutfen Python 3 kurun."
  exit 1
fi
exec python3 server.py
