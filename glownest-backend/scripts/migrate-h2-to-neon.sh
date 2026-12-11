#!/usr/bin/env bash
# One-off import of the legacy H2 file database into Neon PostgreSQL.
#
#   ./scripts/migrate-h2-to-neon.sh --dry-run   # copy + summary, then roll back
#   ./scripts/migrate-h2-to-neon.sh             # copy + summary, commit
#
# Credentials come from glownest-backend/.env (DB_URL, DB_USERNAME, DB_PASSWORD),
# or from the environment when already set. The H2 file is opened read-only from
# ./data/glownest; override with H2_URL / H2_USERNAME / H2_PASSWORD.
set -euo pipefail
cd "$(dirname "$0")/.."

read_env() {
  local key="$1"
  if [ -f .env ]; then
    grep -m1 "^${key}=" .env | cut -d= -f2- || true
  fi
}

DB_URL="${DB_URL:-$(read_env DB_URL)}"
DB_USERNAME="${DB_USERNAME:-$(read_env DB_USERNAME)}"
DB_PASSWORD="${DB_PASSWORD:-$(read_env DB_PASSWORD)}"

if [ -z "${DB_URL}" ] || [ -z "${DB_USERNAME}" ] || [ -z "${DB_PASSWORD}" ]; then
  echo "DB_URL, DB_USERNAME and DB_PASSWORD must be set (or present in glownest-backend/.env)" >&2
  exit 1
fi
export DB_URL DB_USERNAME DB_PASSWORD

find_jar() {
  local files
  files=$(ls $1 2>/dev/null || true)
  if [ -n "$files" ]; then
    printf '%s\n' "$files" | sort -V | tail -1
  fi
}

H2_JAR="$(find_jar "$HOME/.m2/repository/com/h2database/h2/*/h2-*.jar")"
PG_JAR="$(find_jar "$HOME/.m2/repository/org/postgresql/postgresql/*/postgresql-*.jar")"

if [ -z "$H2_JAR" ]; then
  echo "H2 driver not found in the local Maven repository. Fetch it once with:" >&2
  echo "  ./mvnw dependency:get -Dartifact=com.h2database:h2:2.4.240" >&2
  exit 1
fi
if [ -z "$PG_JAR" ]; then
  echo "PostgreSQL driver not found in the local Maven repository. Run ./mvnw dependency:resolve first." >&2
  exit 1
fi

case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    SEP=';'
    H2_JAR="$(cygpath -w "$H2_JAR")"
    PG_JAR="$(cygpath -w "$PG_JAR")"
    ;;
  *)
    SEP=':'
    ;;
esac

exec java -cp "${H2_JAR}${SEP}${PG_JAR}" scripts/MigrateH2ToNeon.java "$@"
