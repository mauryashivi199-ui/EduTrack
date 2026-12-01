# Application Load Balancer Module (Phase 6/9 Implementation)
# Terminates HTTPS (ACM) in public subnets and forwards traffic to backend targets.
variable "environment" {
  type = string
}
