#!/usr/bin/env bash
# Link machinelearning147/gold-compare to the existing Vercel project (run after GitHub App access).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

AUTH="$HOME/Library/Application Support/com.vercel.cli/auth.json"
if [[ ! -f "$AUTH" ]]; then
  echo "Run: npx vercel login   (as machinelearning147)"
  exit 1
fi

TOKEN=$(python3 -c "import json; print(json.load(open('$AUTH'))['token'])")
PROJ=$(python3 -c "import json; print(json.load(open('.vercel/project.json'))['projectId'])")
TEAM=$(python3 -c "import json; print(json.load(open('.vercel/project.json'))['orgId'])")

echo "Linking Vercel project $PROJ to machinelearning147/gold-compare ..."
RESP=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"github","repo":"gold-compare","org":"machinelearning147","productionBranch":"main"}' \
  "https://api.vercel.com/v10/projects/$PROJ/link?teamId=$TEAM")

if echo "$RESP" | grep -q '"error"'; then
  echo "$RESP" | python3 -m json.tool
  echo ""
  echo "If code is repo_not_found, install Vercel on GitHub:"
  echo "  https://github.com/apps/vercel/installations/new"
  echo "Grant access to machinelearning147 and the gold-compare repo, then run this script again."
  exit 1
fi

echo "Linked. Setting production branch to main ..."
curl -s -X PATCH \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"gitRepository":{"productionBranch":"main"}}' \
  "https://api.vercel.com/v9/projects/$PROJ?teamId=$TEAM" >/dev/null

echo "Done. Verify: npx vercel project inspect gold-compare"
npx vercel project inspect gold-compare 2>/dev/null | sed -n '/Git/,/Sandbox/p'