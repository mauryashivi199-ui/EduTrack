variable "environment" {
  type = string
}

variable "log_retention_days" {
  type    = number
  default = 14
}

variable "enable_alb_alarm" {
  type    = bool
  default = true
}

variable "enable_rds_alarm" {
  type    = bool
  default = true
}

variable "alb_arn_suffix" {
  type    = string
  default = ""
}

variable "rds_identifier" {
  type    = string
  default = ""
}

resource "aws_cloudwatch_log_group" "backend" {
  name              = "/edutrack/${var.environment}/backend"
  retention_in_days = var.log_retention_days
}

resource "aws_sns_topic" "alerts" {
  name = "edutrack-${var.environment}-alerts"
}

resource "aws_cloudwatch_metric_alarm" "alb_5xx" {
  count               = var.enable_alb_alarm ? 1 : 0
  alarm_name          = "edutrack-${var.environment}-alb-5xx"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "HTTPCode_Target_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = 300
  statistic           = "Sum"
  threshold           = 10
  alarm_description   = "Triggers when backend returns >10 5XX errors in 5 minutes"
  alarm_actions       = [aws_sns_topic.alerts.arn]

  dimensions = {
    LoadBalancer = var.alb_arn_suffix
  }
}

resource "aws_cloudwatch_metric_alarm" "rds_cpu" {
  count               = var.enable_rds_alarm ? 1 : 0
  alarm_name          = "edutrack-${var.environment}-rds-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "Triggers when PostgreSQL CPU exceeds 80% for 10 minutes"
  alarm_actions       = [aws_sns_topic.alerts.arn]

  dimensions = {
    DBInstanceIdentifier = var.rds_identifier
  }
}

output "sns_topic_arn" {
  value = aws_sns_topic.alerts.arn
}
