#!/usr/bin/env sh

set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
CERT_DIR="$ROOT_DIR/cert"
PRIVATE_KEY="$CERT_DIR/private.pem"
PUBLIC_KEY="$CERT_DIR/public.pub"

FORCE=0

if [ "${1:-}" = "--force" ]; then
  FORCE=1
fi

run_install() {
  if command -v sudo >/dev/null 2>&1; then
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
    return
  fi

  if command -v dnf >/dev/null 2>&1; then
    run_install dnf install -y openssl
    return
  fi

  if command -v yum >/dev/null 2>&1; then
    run_install yum install -y openssl
    return
  fi

  if command -v apk >/dev/null 2>&1; then
    run_install apk add openssl
    return
  fi

  if command -v pacman >/dev/null 2>&1; then
    run_install pacman -Sy --noconfirm openssl
    return
  fi

  if command -v brew >/dev/null 2>&1; then
    brew install openssl
    return
  fi

  echo "Error: could not install openssl automatically." >&2
  echo "Install it manually, then rerun this script." >&2
  exit 1
}

if ! command -v openssl >/dev/null 2>&1; then
  install_openssl
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "Error: openssl installation did not succeed." >&2
  exit 1
fi

mkdir -p "$CERT_DIR"

if [ "$FORCE" -ne 1 ] && { [ -f "$PRIVATE_KEY" ] || [ -f "$PUBLIC_KEY" ]; }; then
  echo "Error: key files already exist in $CERT_DIR." >&2
  echo "Run './generate-cert.sh --force' to overwrite them." >&2
  exit 1
fi

openssl genpkey -algorithm RSA -out "$PRIVATE_KEY" -pkeyopt rsa_keygen_bits:2048
openssl rsa -pubout -in "$PRIVATE_KEY" -out "$PUBLIC_KEY"

echo "Private key: $PRIVATE_KEY"
echo "Public key:  $PUBLIC_KEY"
