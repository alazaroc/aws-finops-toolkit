# Reports

Each report is stored in Amazon S3 and, except the historical one, also sent by email through SES.

## 1. Cost Analysis Report

Monthly cost breakdown by tag/grouping with anomaly detection.

![Cost Analysis Report 1](images/screenshot-email-cost-analysis-1.png)
![Cost Analysis Report 2](images/screenshot-email-cost-analysis-2.png)

**Multi-account (AWS Organizations)**

When deployed in the management account (or a Cost Explorer delegated administrator), the report auto-detects AWS Organizations and consolidates the whole org: a per-account breakdown, plus net cost after AWS credits. Single-account setups keep working unchanged, no configuration needed (`organization.enabled: auto`).

![Cost Analysis Report - Organization / multi-account](images/screenshot-email-cost-report-multiaccount.png)

## 2. Compliance Report

Validation of required tags across all regions.

![Compliance Report 1](images/screenshot-email-compliance-1.png)
![Compliance Report 2](images/screenshot-email-compliance-2.png)

## 3. Tag Inventory Report

Tag key usage inventory plus similarity detection to spot likely typos.

![Tag Inventory Report 1](images/screenshot-email-inventory-1.png)
![Tag Inventory Report 2](images/screenshot-email-inventory-2.png)

## 4. Optimization Insights

Consolidated savings and optimization recommendations.

![Optimization Insights Report 1](images/screenshot-email-optimization-insights-1.png)
![Optimization Insights Report 2](images/screenshot-email-optimization-insights-2.png)
![Optimization Insights Report 3](images/screenshot-email-optimization-insights-3.png)

## 5. Historical Cost Analysis (on demand)

Manual deep-dive report (HTML/JSON), available only in Amazon S3.

![Historical Cost Report - on Amazon S3](images/screenshot-email-historical-cost-analysis-0.png)
![Historical Cost Report - 1](images/screenshot-email-historical-cost-analysis-1.png)
![Historical Cost Report - 2](images/screenshot-email-historical-cost-analysis-2.png)
