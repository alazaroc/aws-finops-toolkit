---
inclusion: always
---

# Structure and conventions

Layers (imports go one way): `core` <- `domain` <- `infrastructure` <- `lambdas`.

- `src/core`: shared base classes and utilities (`BaseFinOpsService`, `ConfigLoader`).
- `src/domain/{costs,governance,optimization}`: business logic per capability.
- `src/infrastructure`: SES, S3, HTML and `ReportDeliveryService` (generate HTML, save to S3, send email).
- `src/lambdas/<name>/`: thin handlers (`index.ts`, own `package.json`, `tsconfig.json`).
- `src/types/finops-config.ts`: config types.
- `config/config.yml` is gitignored; copy it from `config/config.example.yml`.
- `tests/unit/` mirrors `src/`.

## Conventions

- All services extend `BaseFinOpsService`. With SDK v3 never call `.send()` directly: use `this.sendCommand<T>(client, command)`.
- Lambdas import shared code from the parent `src/` directories.
- Reports go to S3 bucket `finops-toolkit-reports-{accountId}`.
- Naming: kebab-case files, PascalCase classes, camelCase functions and variables.
- Each API call must be caught individually so a partial report beats a failure.
- Throttling: exponential backoff with a retry limit.
- Regions: never hardcode; use `region-service.ts` or config.
