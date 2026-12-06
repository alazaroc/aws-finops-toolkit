---
inclusion: always
---

# Tech

- **IaC**: AWS SAM. Deploy only with `npm run deploy` (`scripts/deploy.js` generates `template.generated.yaml` and parameters from `config.yml`), never `sam deploy`.
- **Runtime**: Node.js 26 on Lambda (`nodejs26.x`), 512 MB, 300 s default (see `template.yaml` for exceptions).
- **TypeScript**: strict, ES2022, CommonJS. Each lambda is bundled with esbuild (`--external:@aws-sdk/*`).
- **Why**: SAM over CDK (less complexity for pure lambdas), CommonJS (no bundler needed for the runtime), shared `src/` plus per-lambda `package.json` instead of workspaces (5 lambdas).

## Commands

```bash
npm run setup                 # initial setup
npm run build                 # tsc
npm test                      # Jest
npm run validate              # lint + format check + tests
npm run fix                   # eslint --fix + prettier
npm run deploy                # build + deploy (deploy:clean, diff, diff:clean variants)
./scripts/check-lambda-logs.sh 60 errors
```

## Rules

- Declare each lambda's `@aws-sdk/client-*` in its own `package.json`, only what it uses. Check whether the AWS SDK covers a need before adding a dependency.
- No `any` except in `sendCommand<T>()`. Prefer interfaces over types for objects, union types over enums. Type handler event and return value.
- Export config types from `src/types/finops-config.ts`.
- Tests: Jest with `aws-sdk-client-mock`; mock only the AWS SDK and the filesystem, test business logic with real data. Files named `<filename>.test.ts`.
