# Usage

## Verify your sender in SES

After the first deployment, verify the sender address in Amazon SES:

```bash
aws ses verify-email-identity --email-address your-email@domain.com
```

## Run a report on demand

Any analysis can be triggered from the CLI. AWS CLI v2 needs `--cli-binary-format-raw-in-base64-out` to accept a raw JSON payload (remove it on v1).

```bash
# 1. Cost Analysis
aws lambda invoke --function-name finops-cost-analyzer --payload '{}' --cli-binary-format-raw-in-base64-out response-cost-analysis.json --region us-east-1

# 2. Compliance Check
aws lambda invoke --function-name finops-compliance-checker --payload '{}' --cli-binary-format-raw-in-base64-out response-compliance-check.json --region us-east-1

# 3. Tag Inventory
aws lambda invoke --function-name finops-tag-inventory --payload '{}' --cli-binary-format-raw-in-base64-out response-tag-inventory.json --region us-east-1

# 4. Optimization Insights
aws lambda invoke --function-name finops-optimization-insights --payload '{}' --cli-binary-format-raw-in-base64-out response-optimization-insights.json --region us-east-1

# 5. Historical Analysis (e.g. last 6 months, grouped by the "project" tag)
aws lambda invoke --function-name finops-historical-cost-analyzer --payload '{"monthsBack":0,"periodLength":6,"groupBy":"project"}' --cli-binary-format-raw-in-base64-out response-historical.json --region us-east-1
```

> [!WARNING]
> The Cost Explorer API charges **$0.01 per request**. Each execution sends about 2 requests. Prefer the schedules over frequent manual runs.

## Check logs

Scan all functions for errors:

```bash
./scripts/check-lambda-logs.sh 60 errors
```

See [check-lambda-logs-GUIDE.md](check-lambda-logs-GUIDE.md) for the full usage.

## Clean up

Remove the stack (the S3 bucket stays if it still has files):

```bash
aws cloudformation delete-stack --stack-name finops-toolkit --region us-east-1
```
