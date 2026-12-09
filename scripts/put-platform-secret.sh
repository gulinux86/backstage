#!/usr/bin/env bash
# Creates or updates platform/backstage in Secrets Manager, the one secret the
# cluster's ExternalSecret reads (platform-gitops components/backstage). Asks for each
# value without echoing it; generates the Postgres password on first run and keeps it
# afterwards (changing it would lock Backstage out of an existing database).
#
#   GITHUB_TOKEN               fine-grained token: Contents read on all repositories,
#                              Actions read and write on platform-gitops
#   AUTH_GITHUB_CLIENT_ID      } the GitHub OAuth App for sign-in, callback
#   AUTH_GITHUB_CLIENT_SECRET  } http://localhost:7007/api/auth/github/handler/frame
set -euo pipefail
NAME=platform/backstage
REGION=${AWS_REGION:-us-east-1}

ask() { local v; read -rsp "$1: " v; echo >&2; printf '%s' "$v"; }
GITHUB_TOKEN=$(ask GITHUB_TOKEN)
AUTH_GITHUB_CLIENT_ID=$(ask AUTH_GITHUB_CLIENT_ID)
AUTH_GITHUB_CLIENT_SECRET=$(ask AUTH_GITHUB_CLIENT_SECRET)

if CURRENT=$(aws secretsmanager get-secret-value --region "$REGION" --secret-id "$NAME" \
    --query SecretString --output text 2>/dev/null); then
  POSTGRES_PASSWORD=$(jq -r .POSTGRES_PASSWORD <<<"$CURRENT")
  EXISTS=true
else
  POSTGRES_PASSWORD=$(openssl rand -hex 24)
  EXISTS=false
fi

VALUE=$(jq -n --arg a "$GITHUB_TOKEN" --arg b "$AUTH_GITHUB_CLIENT_ID" \
  --arg c "$AUTH_GITHUB_CLIENT_SECRET" --arg d "$POSTGRES_PASSWORD" \
  '{GITHUB_TOKEN: $a, AUTH_GITHUB_CLIENT_ID: $b, AUTH_GITHUB_CLIENT_SECRET: $c, POSTGRES_PASSWORD: $d}')

if [ "$EXISTS" = true ]; then
  aws secretsmanager put-secret-value --region "$REGION" --secret-id "$NAME" \
    --secret-string "$VALUE" >/dev/null
else
  aws secretsmanager create-secret --region "$REGION" --name "$NAME" \
    --description "Backstage (platform-gitops components/backstage)" \
    --secret-string "$VALUE" >/dev/null
fi
echo "$NAME saved. The ExternalSecret refreshes hourly; to apply now:"
echo "  kubectl -n backstage annotate externalsecret backstage force-sync=\$(date +%s) --overwrite"
echo "  kubectl -n backstage rollout restart deployment backstage"
