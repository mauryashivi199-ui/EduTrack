variable "environment" {
  type = string
}

variable "log_retention_days" {
  type    = number
  default = 14
}

resource "aws_cloudwatch_log_group" "backend" {
  name              = "/edutrack/${var.environment}/backend"
  retention_in_days = var.log_retention_days
}

resource "aws_sns_topic" "alerts" {
  name = "edutrack-${var.environment}-alerts"
}

output "sns_topic_arn" {
  value = aws_sns_topic.alerts.arn
}
