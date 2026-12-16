# Hosting

The website is served by Cloudflare from the same account as the forms (`worker/`).

| What | Name on Cloudflare | Address |
| --- | --- | --- |
| The website | `tcc-website` | www.thecodeconsortium.com, once the domain is switched over |
| The address without www | `tcc-apex-redirect` | thecodeconsortium.com, sends people to www |
| The forms | `tcc-forms` | forms.thecodeconsortium.com |

## Publish

1. `npm ci`, and `npm ci` inside `worker/` (that is where wrangler is installed).
2. `cd worker && npx wrangler login`, once per computer.
3. `npm run publish:site` in the main folder. It checks the code, builds the live version and uploads it.

Publish only from `main`. GitHub checks every change but no longer publishes the site.

To go back to an earlier version: Cloudflare > Workers & Pages > tcc-website > Deployments > Rollback.

## Switching the domain from GitHub Pages (once)

Both Workers are already connected to their addresses by a route (`routes` in the two `wrangler.toml` files). A route only works while the DNS record is **Proxied**, so the switch is made in Cloudflare > thecodeconsortium.com > DNS > Records:

1. Set the `www` CNAME record (`the-code-consortium.github.io`) to **Proxied**.
2. Set the four A records of the bare domain (`185.199.108.153` to `185.199.111.153`) to **Proxied**.

Leave every MX and TXT record alone: they carry the email. To go back to the old site, set the same five records to **DNS only**.

Cloudflare refuses a Worker "custom domain" on an address that already has a record, which is why routes are used here.

Once everything has worked for a week or two, unpublish the old copy on GitHub: landing-page repository > Settings > Pages.
