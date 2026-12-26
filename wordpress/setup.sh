#!/usr/bin/env bash
# One-time local setup: installs WordPress, Secure Custom Fields, activates the plugin,
# imports the approved starter content.
set -euo pipefail
cd "$(dirname "$0")"
wp() { docker compose run --rm cli wp "$@"; }

sleep 5
wp core is-installed 2>/dev/null || wp core install \
  --url=http://localhost:8080 --title="Cosmetic Evidence CMS" \
  --admin_user=admin --admin_password=admin --admin_email=admin@example.com --skip-email
wp rewrite structure '/%postname%/' --hard
wp plugin install secure-custom-fields --activate
wp plugin activate ce-headless
wp ce seed
echo
echo "WordPress:  http://localhost:8080/wp-admin  (admin / admin)"
echo "REST API:   http://localhost:8080/wp-json/ce/v1/home"
echo "Next.js:    WP_API_URL=http://localhost:8080/wp-json/ce/v1 WP_SHARED_SECRET=local-dev-secret npm run dev"
