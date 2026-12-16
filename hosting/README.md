# Hosting

The website is served by Cloudflare from the same account as the forms (`worker/`).

| What | Name on Cloudflare | Address |
| --- | --- | --- |
| The website | `tcc-website` | www.thecodeconsortium.com |
| The address without www | `tcc-apex-redirect` | thecodeconsortium.com, sends people to www |
| The forms | `tcc-forms` | forms.thecodeconsortium.com |

## Publish

Merge into `main`. GitHub checks the code, builds it and uploads it to Cloudflare (`.github/workflows/deploy.yml`). Pull requests are checked but not published.

It needs two things in the GitHub repository, under Settings > Secrets and variables > Actions:

- Secret `CLOUDFLARE_API_TOKEN`: made in Cloudflare > My Profile > API Tokens > Create Token, with the template "Edit Cloudflare Workers", limited to The Code Consortium's account and the zone thecodeconsortium.com.
- Variable `CLOUDFLARE_ACCOUNT_ID`.

To publish by hand from a computer that is logged in to wrangler: `npm ci`, `npm ci --prefix worker`, then `npm run publish:site`. Only from `main`.

The forms (`worker/`) and the redirect (`hosting/apex/`) are not part of this; they are deployed by hand when they change.

To go back to an earlier version: Cloudflare > Workers & Pages > tcc-website > Deployments > Rollback.

## Switching the domain from GitHub Pages (once)

Both Workers are already connected to their addresses by a route (`routes` in the two `wrangler.toml` files). A route only works while the DNS record is **Proxied**, so the switch is made in Cloudflare > thecodeconsortium.com > DNS > Records:

1. Set the `www` CNAME record (`the-code-consortium.github.io`) to **Proxied**.
2. Set the four A records of the bare domain (`185.199.108.153` to `185.199.111.153`) to **Proxied**.

Leave every MX and TXT record alone: they carry the email. To go back to the old site, set the same five records to **DNS only**.

Cloudflare refuses a Worker "custom domain" on an address that already has a record, which is why routes are used here.

Once everything has worked for a week or two, unpublish the old copy on GitHub: landing-page repository > Settings > Pages.
