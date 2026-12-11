#!/usr/bin/env sh
# Runs a check command against the commits being pushed, not the working tree,
# so uncommitted or untracked files never make a push fail.
# Usage (from .husky/pre-push): sh .husky/check-pushed.sh npm run quality:check
#
# Clean working tree: the check runs in place (no extra cost).
# Local changes: the pushed commit is checked out in a temporary worktree outside
# the repo, with node_modules cloned copy-on-write (APFS/reflink, no extra disk).
set -eu

ZERO_SHA=0000000000000000000000000000000000000000
repo=$(git rev-parse --show-toplevel)
head_sha=$(git rev-parse HEAD)

# git passes "<local ref> <local sha> <remote ref> <remote sha>" per pushed ref on stdin.
shas=""
if [ -t 0 ]; then
  shas=$head_sha
else
  while read -r _local_ref local_sha _remote_ref _remote_sha; do
    [ "$local_sha" = "$ZERO_SHA" ] && continue # branch deletion: nothing to check
    case " $shas " in *" $local_sha "*) ;; *) shas="$shas $local_sha" ;; esac
  done
fi

clone_dir() {
  cp -c -R "$1" "$2" 2>/dev/null || cp -R --reflink=auto "$1" "$2" 2>/dev/null || cp -R "$1" "$2"
}

# Workspace package links inside node_modules are relative, so in the copy they
# point to the worktree's own sources.
copy_node_modules() {
  find "$repo" -maxdepth 4 -name .git -prune -o -type d -name node_modules -prune -print |
    while read -r src; do
      rel=${src#"$repo"/}
      [ -d "$(dirname "$1/$rel")" ] && [ ! -e "$1/$rel" ] || continue
      clone_dir "$src" "$1/$rel"
    done
}

worktree=""
cleanup() {
  if [ -n "$worktree" ]; then
    git -C "$repo" worktree remove --force "$worktree" 2>/dev/null || rm -rf "$worktree"
    worktree=""
  fi
}
trap cleanup EXIT INT TERM

# Delete leftovers of earlier runs that were killed. Only dirs older than 2 h, so a push
# running in parallel is never touched.
find "${TMPDIR:-/tmp}" -maxdepth 1 -name 'pre-push.*' -mmin +120 -exec rm -rf {} + 2>/dev/null || true
git -C "$repo" worktree prune

for sha in $shas; do
  short=$(git rev-parse --short "$sha")
  if [ "$sha" = "$head_sha" ] && [ -z "$(git status --porcelain)" ]; then
    echo "pre-push: checking $short (working tree is clean)"
    (cd "$repo" && "$@")
    continue
  fi
  echo "pre-push: checking $short in a temporary worktree (local changes are ignored)"
  worktree=$(mktemp -d "${TMPDIR:-/tmp}/pre-push.XXXXXX")
  git -C "$repo" worktree add --detach --quiet "$worktree" "$sha"
  copy_node_modules "$worktree"
  (cd "$worktree" && "$@")
  cleanup
done
