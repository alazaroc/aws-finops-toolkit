/**
 * Simplified configuration types
 */

interface EmailConfig {
  from: string;
  to: string[];
  display_name?: string;
}

interface CostAnalysisConfig {
  group_by_tag: string | string[]; // Support single tag or multiple tags
  total_monthly_threshold: number;
  group_value_thresholds?: Record<string, Record<string, number>>;
  project_thresholds?: Record<string, Record<string, number>>;
  /** Cost Categories (Billing) to report on, in addition to the tag grouping. */
  group_by_cost_category?: string[];
  /** Anomaly detection: minimum % increase vs previous month (default 25). */
  anomaly_min_percent_increase?: number;
  /** Anomaly detection: minimum $ increase. Default: max($0.50, 5% of previous total). */
  anomaly_min_dollar_diff?: number;
  exclude_services?: string[];
  include_services?: string[];
  exclude_accounts?: string[];
  include_accounts?: string[];
}

interface ComplianceConfig {
  required_tags?: string[];
  include_regions?: string[];
  exclude_regions?: string[];
}

interface TagInventoryConfig {
  required_tags?: string[];
  include_regions?: string[];
  exclude_regions?: string[];
}

interface ScheduleConfig {
  cost_analysis: "monthly" | "weekly" | "daily";
  compliance_check: "weekly" | "daily";
}

interface OrganizationConfig {
  enabled: "auto" | boolean;
  show_account_breakdown: boolean;
  excluded_accounts?: string[];
}

export interface SimpleFinOpsConfig {
  account_id: string;
  account_alias?: string;
  email_config?: EmailConfig;
  cost_analysis: CostAnalysisConfig;
  required_tags: string[];
  schedules: ScheduleConfig;
  regions?: string[];
  compliance?: ComplianceConfig;
  tag_inventory?: TagInventoryConfig;
  organization?: OrganizationConfig;
}
