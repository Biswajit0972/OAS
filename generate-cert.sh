#!/usr/bin/env sh

set -eu
umask 077  # new files are readable only by you

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
CERT_DIR="$ROOT_DIR/cert"
PRIVATE_KEY="$CERT_DIR/private.pem"
PUBLIC_KEY="$CERT_DIR/public.pub"
ENV_FILE="$ROOT_DIR/.env"

FORCE=0
if [ "${1:-}" = "--force" ]; then
  FORCE=1
fi

run_install() {
  if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then
    sudo "$@"
  else
    "$@"
  fi
}

install_openssl() {
  echo "openssl not found. Attempting to install it..."

  if command -v apt-get >/dev/null 2>&1; then
    run_install apt-get update
    run_install apt-get install -y openssl
  elif command -v dnf >/dev/null 2>&1; then
    run_install dnf install -y openssl
  elif command -v yum >/dev/null 2>&1; then
    run_install yum install -y openssl
  elif command -v apk >/dev/null 2>&1; then
    run_install apk add openssl
  elif command -v pacman >/dev/null 2>&1; then
    run_install pacman -Sy --noconfirm openssl
  elif command -v brew >/dev/null 2>&1; then
    brew install openssl
  else
    echo "Error: install openssl manually, then rerun this script." >&2
    exit 1
  fi
}

if ! command -v openssl >/dev/null 2>&1; then
  install_openssl
fi

mkdir -p "$CERT_DIR"

# Generate a new pair only if there is no private key, or --force is given
if [ "$FORCE" -eq 1 ] || [ ! -f "$PRIVATE_KEY" ]; then
  openssl genpkey -algorithm RSA -out "$PRIVATE_KEY" -pkeyopt rsa_keygen_bits:2048
  echo "Generated new private key."
else
  echo "Using existing private key (use --force to replace it)."
fi

# jose needs PKCS#8
if ! grep -q "BEGIN PRIVATE KEY" "$PRIVATE_KEY"; then
  openssl pkcs8 -topk8 -nocrypt -in "$PRIVATE_KEY" -out "$PRIVATE_KEY.tmp"
  mv "$PRIVATE_KEY.tmp" "$PRIVATE_KEY"
fi

# Always derive the public key so the pair matches
openssl pkey -in "$PRIVATE_KEY" -pubout -out "$PUBLIC_KEY"

PRIVATE_B64="$(openssl base64 -A -in "$PRIVATE_KEY")"
PUBLIC_B64="$(openssl base64 -A -in "$PUBLIC_KEY")"

# Create .env if missing, then replace only the two JWT lines
touch "$ENV_FILE"
TMP_FILE="$(mktemp)"
trap 'rm -f "$TMP_FILE"' EXIT

awk '!/^(export )?JWT_(PRIVATE|PUBLIC)_KEY=/' "$ENV_FILE" > "$TMP_FILE"
printf 'JWT_PRIVATE_KEY=%s\nJWT_PUBLIC_KEY=%s\n' "$PRIVATE_B64" "$PUBLIC_B64" >> "$TMP_FILE"
cat "$TMP_FILE" > "$ENV_FILE"

echo "Private key: $PRIVATE_KEY"
echo "Public key:  $PUBLIC_KEY"
echo "Updated:     $ENV_FILE"