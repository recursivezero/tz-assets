# Threadzip Assets Worker

Cloudflare Worker for serving the Threadzip R2 asset bucket through:

<https://assets.threadzip.com/>

The Worker provides a simple index-page behavior for the R2 bucket while continuing to serve all other objects directly from R2.

## Architecture

```text
Browser
   |
   v
https://assets.threadzip.com/
   |
   v
Cloudflare Worker
   |
   v
R2: threadzip-bucket
````

The Worker is responsible for routing requests to the R2 bucket.

### Root URL

A request to:

```text
https://assets.threadzip.com/
```

is served from:

```text
threadzip-bucket/index.html
```

### Other objects

All other paths are mapped directly to R2 object keys.

For example:

```text
https://assets.threadzip.com/example.jpg
```

maps to:

```text
threadzip-bucket/example.jpg
```

And:

```text
https://assets.threadzip.com/fabrics/cotton.jpg
```

maps to:

```text
threadzip-bucket/fabrics/cotton.jpg
```

## Project Structure

```text
tz-assets/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   └── index.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── worker-configuration.d.ts
├── wrangler.jsonc
├── .gitignore
├── LICENSE
└── README.md
```

## Requirements

* Node.js
* npm
* Cloudflare account
* Wrangler CLI
* Access to the `threadzip-bucket` R2 bucket

## Install

Clone the repository:

```bash
git clone <repository-url>
cd tz-assets
```

Install dependencies:

```bash
npm install
```

## Cloudflare Authentication

For local development and deployment, authenticate Wrangler:

```bash
npx wrangler login
```

This opens Cloudflare authentication in your browser.

## Local Development

Start the Worker locally:

```bash
npx wrangler dev
```

The Worker will be available at:

```text
http://localhost:8787
```

The R2 binding is configured with:

```json
"remote": true
```

so local development uses the actual Cloudflare R2 bucket rather than a local R2 emulator.

## Deploy

Deploy the Worker manually with:

```bash
npx wrangler deploy
```

The production Worker is configured to handle:

```text
assets.threadzip.com/*
```

## GitHub Actions

Production deployments are automated through GitHub Actions.

A push to the `main` branch triggers:

```text
Git push
   |
   v
GitHub Actions
   |
   v
npm ci
   |
   v
wrangler deploy
   |
   v
Cloudflare Worker
```

The GitHub repository requires these secrets:

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

The API token should have only the permissions required to deploy the Worker.

## R2 Bucket

The Worker uses the following R2 bucket:

```text
threadzip-bucket
```

The binding is:

```text
ASSETS
```

The binding is defined in `wrangler.jsonc`.

## Important Files

### `src/index.ts`

Contains the Worker request handling logic.

### `wrangler.jsonc`

Contains the Cloudflare Worker configuration, including:

* Worker name
* Entry point
* R2 binding
* R2 bucket
* Production route

### `worker-configuration.d.ts`

Generated Cloudflare Worker type definitions used by TypeScript.

Regenerate them after changing Worker bindings:

```bash
npx wrangler types
```

### `tsconfig.json`

TypeScript configuration for the Worker and generated Cloudflare types.

## Production URLs

Root:

```text
https://assets.threadzip.com/
```

R2 index:

```text
https://assets.threadzip.com/index.html
```

Individual assets:

```text
https://assets.threadzip.com/<object-key>
```

## Deployment Notes

The R2 bucket is not stored in this repository.

Git contains only:

* Worker source code
* Cloudflare configuration
* TypeScript configuration
* Deployment configuration

The actual assets remain in Cloudflare R2.

Do not commit:

* Cloudflare API tokens
* Account credentials
* `.env` files
* `.dev.vars`
* `node_modules`
* Wrangler local state

## License

See [LICENSE](LICENSE).
