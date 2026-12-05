<div align="center">

# AWS FinOps Toolkit

**AWS gives you the pieces. This turns them into operations.** Automated cost analysis, tag governance and operational reporting that complement Cost Explorer and Budgets instead of replacing them.

[![CI](https://github.com/alazaroc/aws-finops-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/alazaroc/aws-finops-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%E2%89%A526-brightgreen)
![AWS Serverless](https://img.shields.io/badge/AWS-serverless-FF9900?logo=amazonaws&logoColor=white)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

## What it does

Five Lambda functions, driven by EventBridge schedules and one YAML file, deliver reports to your inbox and to S3:

- **Cost analysis**: monthly breakdown by tag, anomaly detection, multi-account consolidation with AWS Organizations.
- **Compliance**: required tags validated across all regions.
- **Tag inventory**: tag key usage and similarity detection to spot typos.
- **Optimization insights**: Compute Optimizer, Cost Optimization Hub and Trusted Advisor recommendations, consolidated and prioritized.
- **Historical analysis**: on-demand deep dive saved to S3.

It also creates an optional account-level AWS Budget with email alerts. See every report with screenshots in [docs/reports.md](docs/reports.md).

## Why use it

|                | Native AWS                                                                | AWS FinOps Toolkit                                                      |
| -------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Approach**   | **Pull (console-first)**: you log in and look for data.                   | **Push (operations-first)**: insights and reports come to you by email. |
| **Simplicity** | Requires navigating multiple services (Cost Explorer, Config, Optimizer). | Consolidated view configured via a single YAML file.                    |
| **Governance** | Tag Editor allows changes but doesn't track typos easily.                 | **Tag Inventory** detects similarity and validates required keys.       |
| **Cost**       | Deep dashboards (CID/QuickSight) cost $100-200+/month.                    | **Lightweight**: Lambda free tier or low cost, plus S3.                 |

What it does not do: build BI dashboards, fix tags automatically, apply recommendations or block deployments. See the [coverage matrix](docs/finops-framework.md).

> [!WARNING]
> The Cost Explorer API charges **$0.01 per request**. Each execution sends about 2 requests. Run the reports on a schedule (weekly or monthly) instead of frequent manual triggers.

## How it works

[![Architecture](docs/architecture/architecture.png)](docs/architecture/architecture.drawio)

## Run it yourself

Requirements: Node.js 26+, AWS CLI configured, AWS SAM CLI.

```bash
git clone https://github.com/alazaroc/aws-finops-toolkit
cd aws-finops-toolkit
npm run setup
cp config/config.example.yml config/config.yml   # emails, budget amount, schedules...
npm run deploy
```

Always use `npm run deploy` instead of `sam deploy` ([details](docs/deploy-GUIDE.md)). Then verify your sender in SES and trigger a first report: see [docs/usage.md](docs/usage.md).

## Documentation

| Doc                                                                | Content                                   |
| ------------------------------------------------------------------ | ----------------------------------------- |
| [docs/reports.md](docs/reports.md)                                 | The five reports, with screenshots        |
| [docs/usage.md](docs/usage.md)                                     | SES setup, on-demand runs, logs, clean up |
| [docs/deploy-GUIDE.md](docs/deploy-GUIDE.md)                       | Deployment script reference               |
| [docs/setup-GUIDE.md](docs/setup-GUIDE.md)                         | Dependency installation script reference  |
| [docs/check-lambda-logs-GUIDE.md](docs/check-lambda-logs-GUIDE.md) | Lambda log review script                  |
| [docs/finops-framework.md](docs/finops-framework.md)               | FinOps framework coverage                 |
| [CONTRIBUTING.md](CONTRIBUTING.md)                                 | How to contribute                         |

## License

[MIT](LICENSE) · Maintained by Alejandro Lazaro Chueca ([@alazaroc](https://github.com/alazaroc)). Open an issue or PR for questions.
