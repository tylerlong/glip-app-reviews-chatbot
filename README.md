# Glip App Reviews Chatbot

Developers please refer to [this](https://github.com/tylerlong/glip-ping-chatbot/tree/lambda).

## Development setup

Local checks were validated with Node.js 24.22.2 and pnpm 12.18.0. The Lambda runtime is configured separately.

```sh
npm install --global pnpm@12.18.0
pnpm install --frozen-lockfile
pnpm exec tsc
pnpm exec biome check src
```

Run `pnpm exec biome check --write src` to format the source and apply Biome's safe fixes.

`pnpm test` fetches the past seven days of reviews from Birdeye and prints them locally. It reads `BIRDEYE_API_KEY` and `BIRDEYE_BUSINESS_ID` from `.myenv`.

## Check the Lambda package locally

In a disposable checkout, install dependencies and run the TypeScript build above. Create a dummy `.env.yml` for Serverless:

```yaml
RINGCENTRAL_CHATBOT_DATABASE_USERNAME: local
RINGCENTRAL_CHATBOT_DATABASE_PASSWORD: local-placeholder
```

Run `pnpm exec serverless package` to write the Lambda ZIP to `.serverless/` without deploying. To repeat the check offline, run `pnpm fetch` before disconnecting, then use `pnpm install --offline --frozen-lockfile` in the disposable checkout with the same pnpm store and metadata cache.

`pnpm run deploy` builds and deploys to AWS using the configured profile and requires the real deployment configuration.
