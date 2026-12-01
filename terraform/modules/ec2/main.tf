# EC2 Application Host Module (Phase 6/9 Implementation)
# Provisions Docker host EC2 instances in private subnets with SSM access and no public SSH.
variable "environment" {
  type = string
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}
