# Google Analytics

The GitLab release build passes the public measurement ID for consensusarb.com
to Next.js through the Docker build argument `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID`.
Leave it unset for local use. With no valid ID, the layout omits the consent
lookup, settings button, frame and Google tag.

The browser checks a saved choice first. Otherwise `/api/analytics-consent`
uses the last address appended by Coolify's Traefik proxy to X-Forwarded-For.
It returns only a boolean, with caching disabled. EU, UK, unknown location and
failed lookups all require opt-in. Analytics settings in the footer lets
visitors change their choice. Withdrawal removes the frame and GA cookies.

The tag runs in a separate same-origin document with a fixed URL, no referrer,
no forms and no router. This keeps automatic history tracking away from visitor
URLs. The parent queues one manual page view per path in `src/lib/navigation.ts`.
The URL and title are built from that list. Keep automatic page views disabled
in both the global tag settings and the stream configuration call.

## Country data

`data/dbip/dbip-country-lite.mmdb.gz` is the unmodified December 2026
[IP to Country Lite](https://db-ip.com/db/download/ip-to-country-lite) file
by [DB-IP](https://db-ip.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
from eric/first10moves at a3bce0cd. Keep the credit link in Settings.
To refresh, replace the gzip file with the new monthly release, update the
month here and run the checks below.

## Verification

Run the standard build and `npm test` to check the consent endpoint. With Chrome
installed, start a local production build on the test port.

```sh
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-MDTPYM58N6 npm run build
npm start -- -H 127.0.0.1 -p 38456
```

In another terminal run `node scripts/analytics-browser.mjs`. Chrome fetches
the real Google tag and intercepts collection requests so test hits stay local.
To check disabled behavior, rebuild without the ID, start the new build on the
same port and run `node scripts/analytics-browser.mjs --off`.

After release, check the live revision at `/version.json`. In a fresh browser
session, inspect Network for `/g/collect`. Expect a single `en=page_view`
with `tid=G-MDTPYM58N6` and `dl=https://consensusarb.com/` on the homepage.
In the EU or UK, expect no tag or collection request until acceptance.
