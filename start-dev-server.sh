#!/usr/bin/env bash
# Serve unchanged files so the preview respects the production content policy.
set -euo pipefail

site_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
for python_command in python3 python; do
    # --directory requires Python 3.7. Isolated mode avoids importing from the caller's directory.
    if "$python_command" -I -c 'import sys, http.server; sys.exit(sys.version_info < (3, 7))' 2>/dev/null; then
        echo "Starting http://127.0.0.1:8080 — refresh after edits; Ctrl+C stops the server."
        exec "$python_command" -I -m http.server 8080 --bind 127.0.0.1 --directory "$site_root"
    fi
done
echo "Python 3.7 or newer is required to run the local preview." >&2
exit 1
