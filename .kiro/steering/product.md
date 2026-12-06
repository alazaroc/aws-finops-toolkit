---
inclusion: always
---

# Product

AWS FinOps Toolkit: serverless cost visibility and governance reports delivered by email. Complements Cost Explorer and Budgets, does not replace them. Push-based (email) instead of console pull, and cheaper than QuickSight.

| Lambda                     | Domain       | What it does                                                         |
| -------------------------- | ------------ | -------------------------------------------------------------------- |
| `cost-analyzer`            | costs        | Monthly cost by tag/project, anomalies, multi-account (Organizations) |
| `compliance-checker`       | governance   | Required-tag validation in all configured regions                    |
| `tag-inventory`            | governance   | Tag usage with similarity detection (typos)                          |
| `optimization-insights`    | optimization | Compute Optimizer, Cost Optimization Hub and Trusted Advisor         |
| `historical-cost-analyzer` | costs        | On-demand cost deep-dive                                             |

- `organization.enabled: auto` detects an Organization; only `costs` lambdas aggregate member accounts, the others are single-account.
- Cost Explorer costs $0.01/request: keep about 2 requests per execution, reuse data within an execution, and consider API cost in every new feature.

## Design principles

- **Config-driven**: behavior comes from `config/config.yml`, never hardcoded.
- **Fail gracefully**: if an AWS service fails, report partially.
- **Idempotent**: same result regardless of previous state.
- **Least privilege**: each lambda gets only its IAM permissions in `template.yaml`.
