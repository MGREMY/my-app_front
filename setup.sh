#!/usr/bin/env bash
# Renames the template ("my-app") to your project name, in file contents and in file/directory names.
# Run it once, from the repository root, on a fresh fork (before `pnpm install`), then review the diff.
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "Usage: $0 <kebab-case-name>   (e.g. $0 my-wiki)"
  exit 1
fi

NEW_NAME=$1
OLD_NAME=my-app

if [[ ! $NEW_NAME =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  echo "Error: '$NEW_NAME' is not kebab-case (lowercase letters, digits and dashes, e.g. my-wiki)"
  exit 1
fi

if [ ! -f nx.json ] || [ ! -d "apps/$OLD_NAME" ]; then
  echo "Error: run this script from the root of an un-renamed template (apps/$OLD_NAME not found)"
  exit 1
fi

# Generated or third-party folders: never rewritten
PRUNE=(-path ./.git -o -path ./node_modules -o -path ./dist -o -path ./tmp -o -path ./.nx -o -path ./.angular)

echo "Replacing '$OLD_NAME' with '$NEW_NAME' in file contents"
find . \( "${PRUNE[@]}" \) -prune -o -type f -print0 \
  | xargs -0 grep -Il --null "$OLD_NAME" \
  | xargs -0 --no-run-if-empty sed -i "s/$OLD_NAME/$NEW_NAME/g"

echo "Renaming files and directories containing '$OLD_NAME' (deepest first)"
# (-prune does not work with -depth, hence the explicit path filters)
find . -depth -name "*$OLD_NAME*" \
  -not -path './.git/*' -not -path './node_modules/*' -not -path './dist/*' \
  -not -path './tmp/*' -not -path './.nx/*' -not -path './.angular/*' -print0 \
  | while IFS= read -r -d '' path; do
      dir=$(dirname "$path")
      base=$(basename "$path")
      mv "$path" "$dir/${base//$OLD_NAME/$NEW_NAME}"
    done

echo "Done. Run 'pnpm install', then review and commit the changes."
