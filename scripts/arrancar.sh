#!/bin/sh
set -eu

if [ -z "${INFISICAL_UNIVERSAL_AUTH_CLIENT_ID:-}" ]; then
	exec node build
fi

for variable in INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET INFISICAL_PROJECT_ID INFISICAL_ENVIRONMENT; do
	eval "valor=\${$variable:-}"
	if [ -z "$valor" ]; then
		echo "arrancar: falta la variable $variable." >&2
		exit 1
	fi
done

token=$(infisical login --method=universal-auth --plain --silent) || token=''
if [ -z "$token" ]; then
	echo "arrancar: Infisical ($INFISICAL_API_URL) no entregó un token. Revisa las variables INFISICAL_* del contenedor." >&2
	exit 1
fi

INFISICAL_TOKEN="$token" exec infisical run \
	--projectId "$INFISICAL_PROJECT_ID" --env "$INFISICAL_ENVIRONMENT" -- node build
