# FinOps Framework Coverage

How this toolkit maps to the three phases of the FinOps framework.

## 1. Inform (visibility, allocation, reporting)

- Automated email reports with tag-based breakdown
- Cost analysis by tag value and service
- Anomaly detection
- Multi-account consolidation via AWS Organizations (per-account breakdown)
- Historical storage in Amazon S3

## 2. Optimize (identify and execute opportunities)

- Cost Optimization Hub recommendations (rightsizing, purchasing)
- Trusted Advisor cost checks (requires Business/Enterprise Support)
- Compute Optimizer analysis (EC2, Lambda, EBS)
- Consolidation and prioritization of opportunities by potential savings

## 3. Operate (governance and standardization)

- Tag compliance validation across regions
- Tag inventory with similar-tag (typo) detection

## Coverage summary

| Phase    | Coverage |
| -------- | -------- |
| Inform   | High     |
| Optimize | High     |
| Operate  | Medium   |

## Coverage matrix: what each component does and does not do

| Phase        | Component                          | What it delivers                                     | What it does NOT do                 |
| ------------ | ---------------------------------- | ---------------------------------------------------- | ----------------------------------- |
| **Inform**   | cost-analyzer                      | Top services by tag value, anomalies, HTML reports   | Advanced BI / complete dashboards   |
| **Inform**   | compliance-checker + tag-inventory | Required tag control + management                    | Doesn't "fix tags" automatically    |
| **Inform**   | historical-cost-analyzer           | Direct lambda invocation that stores JSON/HTML in S3 | Doesn't generate emails             |
| **Optimize** | optimization-insights              | Consolidated and prioritized recommendations         | Doesn't apply changes automatically |
| **Operate**  | compliance-checker + schedules     | Recurring execution + reports                        | Doesn't block deployments           |
