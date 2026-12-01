# Amazon RDS PostgreSQL Module (Phase 6/9 Implementation)
# Single-AZ for dev, Multi-AZ encrypted PostgreSQL for prod with private subnet isolation.
variable "environment" {
  type = string
}

variable "multi_az" {
  type    = bool
  default = false
}
