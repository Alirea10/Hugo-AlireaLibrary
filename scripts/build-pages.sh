#!/usr/bin/env bash
set -euo pipefail

shallow=$(git rev-parse --is-shallow-repository)
if [[ "$shallow" == true ]]; then
  git fetch --unshallow --no-tags
fi

# Hugo's Git integration expects file paths as UTF-8.
git config --local core.quotePath false
hugo --minify "$@"
