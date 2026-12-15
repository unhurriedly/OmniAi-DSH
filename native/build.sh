#!/bin/bash
# Builds only this package's macOS native hotkey helper. No signing/keychain changes.
set -euo pipefail
NATIVE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
SWIFTC="$(xcrun --find swiftc)"
SDK="$(xcrun --sdk macosx --show-sdk-path)"
mkdir -p "${NATIVE_DIR}/bin" "${NATIVE_DIR}/.build-cache"
if [[ $# -gt 0 ]]; then
  ARCHITECTURES=("$@")
else
  ARCHITECTURES=(arm64 x86_64)
fi
for architecture in "${ARCHITECTURES[@]}"; do
  case "${architecture}" in
    arm64|x86_64) ;;
    *) printf 'Unsupported architecture: %s\n' "${architecture}" >&2; exit 2 ;;
  esac
  output="${NATIVE_DIR}/bin/dsh-window-hotkey-${architecture}"
  "${SWIFTC}" -swift-version 5 -O -sdk "${SDK}" \
    -target "${architecture}-apple-macosx12.0" \
    -module-cache-path "${NATIVE_DIR}/.build-cache" \
    -framework AppKit -framework Carbon \
    "${NATIVE_DIR}/WindowHotkey.swift" -o "${output}"
  chmod 755 "${output}"
  /usr/bin/file "${output}"
done
