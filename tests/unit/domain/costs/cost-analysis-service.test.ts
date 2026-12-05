import { CostAnalysisService } from "../../../../src/domain/costs/cost-analysis-service";
import { CostExplorerService } from "../../../../src/domain/costs/cost-explorer-client";
import { SimpleFinOpsConfig } from "../../../../src/types/finops-config";

describe("CostAnalysisService", () => {
  let config: SimpleFinOpsConfig;
  let service: CostAnalysisService;

  beforeEach(() => {
    config = {
      account_id: "123456789012",
      cost_analysis: {
        group_by_tag: "project",
        total_monthly_threshold: 100,
      },
      required_tags: ["project"],
      schedules: {
        cost_analysis: "monthly",
        compliance_check: "weekly",
      },
      regions: ["us-east-1"],
    };
    service = new CostAnalysisService(config);
    jest.restoreAllMocks();
  });

  it("calculates report correctly with mocked data", async () => {
    // Mock getCombinedRegionAndServiceBreakdown
    // Mock getCombinedRegionAndServiceBreakdown (Current and Previous)
    const combinedMock = jest.spyOn(
      CostExplorerService.prototype,
      "getCombinedRegionAndServiceBreakdown"
    );

    // Current period
    combinedMock.mockResolvedValueOnce({
      ResultsByTime: [
        {
          Groups: [
            { Keys: ["us-east-1", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "50" } } },
            { Keys: ["us-east-1", "AmazonS3"], Metrics: { UnblendedCost: { Amount: "10" } } },
          ],
        },
      ],
    } as any);

    // Previous period
    combinedMock.mockResolvedValueOnce({
      ResultsByTime: [
        {
          Groups: [
            { Keys: ["us-east-1", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "40" } } },
            { Keys: ["us-east-1", "AmazonS3"], Metrics: { UnblendedCost: { Amount: "10" } } },
          ],
        },
      ],
    } as any);

    // Mock getCostsByServiceAndTag (Current and Previous)
    const tagServiceMock = jest.spyOn(CostExplorerService.prototype, "getCostsByServiceAndTag");

    // Current month
    tagServiceMock.mockResolvedValueOnce({
      ResultsByTime: [
        {
          Groups: [
            { Keys: ["project$FinOps", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "40" } } },
            { Keys: ["project$FinOps", "AmazonS3"], Metrics: { UnblendedCost: { Amount: "5" } } },
            { Keys: ["project$Other", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "10" } } },
          ],
        },
      ],
    } as any);

    // Previous month (for anomalies and MoM)
    tagServiceMock.mockResolvedValueOnce({
      ResultsByTime: [
        {
          Groups: [
            { Keys: ["project$FinOps", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "30" } } },
            { Keys: ["project$Other", "AmazonEC2"], Metrics: { UnblendedCost: { Amount: "10" } } },
          ],
        },
      ],
    } as any);

    // Mock getCostsByRecordType (net cost / credits)
    jest.spyOn(CostExplorerService.prototype, "getCostsByRecordType").mockResolvedValue({
      ResultsByTime: [
        {
          Groups: [
            { Keys: ["Usage"], Metrics: { UnblendedCost: { Amount: "60" } } },
            { Keys: ["Credit"], Metrics: { UnblendedCost: { Amount: "-25" } } },
            { Keys: ["Tax"], Metrics: { UnblendedCost: { Amount: "3" } } },
          ],
        },
      ],
    } as any);

    jest
      .spyOn(CostExplorerService.prototype, "getUntaggedCostsByAccountAndService")
      .mockResolvedValue({
        ResultsByTime: [
          {
            Groups: [
              {
                Keys: ["852439566690", "Amazon Route 53"],
                Metrics: { UnblendedCost: { Amount: "0.57" } },
              },
            ],
          },
        ],
      } as any);

    const report = await service.analyzeCosts();

    expect(report.untaggedBreakdown).toEqual([
      expect.objectContaining({
        accountId: "852439566690",
        service: "Amazon Route 53",
        cost: 0.57,
      }),
    ]);
    expect(report.tagCoverage?.untaggedCost).toBe(0);
    expect(report.tagCoverage?.taggedPercentage).toBe(100);
    expect(report.totalCost).toBe(60);
    expect(report.previousTotalCost).toBe(50);
    expect(report.groupedCosts.length).toBe(2);

    // Net cost: Usage (60) + Credit (-25), Tax excluded => 35; credits => 25
    expect(report.netCost).toBe(35);
    expect(report.creditsApplied).toBe(25);

    const finopsGroup = report.groupedCosts.find((p) => p.groupValue === "FinOps");
    expect(finopsGroup?.cost).toBe(45);
    expect(finopsGroup?.previousCost).toBe(30);

    expect(report.serviceBreakdown.length).toBe(2);
    expect(report.serviceBreakdown.find((s) => s.service === "AmazonEC2")?.previousCost).toBe(40);

    expect(report.anomalies.length).toBe(1);
    expect(report.anomalies[0].groupValue).toBe("FinOps");
  });

  describe("small-account anomalies, coverage and cost categories", () => {
    const usage = (key: string[], amount: string) => ({
      Keys: key,
      Metrics: { UnblendedCost: { Amount: amount } },
    });

    const mockSmallAccount = () => {
      jest
        .spyOn(CostExplorerService.prototype, "getCombinedRegionAndServiceBreakdown")
        .mockResolvedValueOnce({
          ResultsByTime: [{ Groups: [usage(["us-east-1", "Bedrock"], "4")] }],
        } as any)
        .mockResolvedValueOnce({
          ResultsByTime: [{ Groups: [usage(["us-east-1", "Bedrock"], "2")] }],
        } as any);
      jest
        .spyOn(CostExplorerService.prototype, "getCostsByRecordType")
        .mockResolvedValue({ ResultsByTime: [{ Groups: [] }] } as any);
      jest
        .spyOn(CostExplorerService.prototype, "getUntaggedCostsByAccountAndService")
        .mockResolvedValue({ ResultsByTime: [{ Groups: [] }] } as any);
    };

    it("flags a relative jump in a small account and computes tag coverage", async () => {
      mockSmallAccount();
      const tagMock = jest.spyOn(CostExplorerService.prototype, "getCostsByServiceAndTag");
      tagMock.mockResolvedValueOnce({
        ResultsByTime: [
          {
            Groups: [usage(["project$app", "Bedrock"], "3"), usage(["project$", "Bedrock"], "1")],
          },
        ],
      } as any);
      tagMock.mockResolvedValueOnce({
        ResultsByTime: [{ Groups: [usage(["project$app", "Bedrock"], "1")] }],
      } as any);

      const report = await service.analyzeCosts();

      expect(report.anomalies.map((a) => a.groupValue)).toEqual(["app"]);
      expect(report.tagCoverage?.taggedPercentage).toBe(75);
      expect(report.tagCoverage?.untaggedCost).toBe(1);
    });

    it("honours configured anomaly thresholds", async () => {
      config.cost_analysis.anomaly_min_dollar_diff = 5;
      mockSmallAccount();
      const tagMock = jest.spyOn(CostExplorerService.prototype, "getCostsByServiceAndTag");
      tagMock.mockResolvedValueOnce({
        ResultsByTime: [{ Groups: [usage(["project$app", "Bedrock"], "4")] }],
      } as any);
      tagMock.mockResolvedValueOnce({
        ResultsByTime: [{ Groups: [usage(["project$app", "Bedrock"], "2")] }],
      } as any);

      const report = await service.analyzeCosts();

      expect(report.anomalies).toHaveLength(0);
    });

    it("queries Cost Categories with the COST_CATEGORY group type", async () => {
      config.cost_analysis.group_by_cost_category = ["By project"];
      mockSmallAccount();
      const tagMock = jest
        .spyOn(CostExplorerService.prototype, "getCostsByServiceAndTag")
        .mockResolvedValue({
          ResultsByTime: [{ Groups: [usage(["blog", "Bedrock"], "4")] }],
        } as any);

      const report = await service.analyzeCosts();

      const types = tagMock.mock.calls.map((c) => [c[0], c[4]]);
      expect(types).toContainEqual(["By project", "COST_CATEGORY"]);
      expect(types).toContainEqual(["project", "TAG"]);
      const category = report.tagBreakdowns.find((b) => b.kind === "cost_category");
      expect(category?.groupedCosts[0].groupValue).toBe("blog");
      expect(category?.costAllocationTagEnabled).toBe(true);
    });
  });
});
