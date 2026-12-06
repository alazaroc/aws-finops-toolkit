---
inclusion: manual
---

# Adding a new lambda

1. Create `src/lambdas/<name>/` with `index.ts`, `package.json`, `tsconfig.json`.
2. Create the domain service in `src/domain/<domain>/`.
3. Add the function to `template.yaml` (copy an existing one).
4. Add it to `config/config.example.yml` under `lambdas:` and `schedules:`.
5. Update `src/types/finops-config.ts`.
6. Register it in `scripts/deploy.js` if it needs extra CloudFormation parameters.
7. Add tests under `tests/unit/` mirroring `src/`.
