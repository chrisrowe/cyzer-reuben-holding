#!/bin/bash
# Publishes the site to Cloudflare Pages.
#
# The custom domain lets browsers keep scripts and styles for hours, so every script and
# stylesheet address gets a ?v=<hash> in the published copy.
set -euo pipefail
cd "$(dirname "$0")"

out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
cp -R site/. "$out/"
v="$(cat site/js/*.js site/css/*.css | shasum | cut -c1-10)"
V="$v" perl -pi -e 's/((?:src|href)="\/?(?:js|css)\/[\w-]+\.(?:js|css))"/$1?v=$ENV{V}"/g' "$out"/*.html
echo "Version $v"

CLOUDFLARE_ACCOUNT_ID=53c59b2fe8bd6ade475b626648ebf450 \
  wrangler pages deploy "$out" --project-name cyzer-reuben-holding --branch main --commit-dirty=true
