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

Only the records for `www` and the bare domain change. Leave every MX and TXT record alone: they carry the email.

1. Note the old records, in case of going back. `www`: CNAME `the-code-consortium.github.io`. Bare domain: A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
2. Add `routes = [{ pattern = "www.thecodeconsortium.com", custom_domain = true }]` to `hosting/wrangler.toml`, above `[assets]`, and publish.
3. `cd worker && npx wrangler deploy --config ../hosting/apex/wrangler.toml`.
4. Check the site, both addresses, the forms and email.
5. On GitHub, in the landing-page repository: Settings > Pages, remove the custom domain and unpublish.
