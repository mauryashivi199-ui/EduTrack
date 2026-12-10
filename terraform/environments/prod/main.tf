terraform {
  required_version = ">= 1.7.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # Uncomment after creating remote state S3 bucket + DynamoDB lock table:
  # backend "s3" {
  #   bucket         = "edutrack-terraform-state"
  #   key            = "prod/terraform.tfstate"
  #   region         = "ap-south-1"
  #   encrypt        = true
  #   dynamodb_table = "edutrack-terraform-locks"
  # }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

variable "acm_certificate_arn" {
  type    = string
  default = ""
}

module "vpc" {
  source             = "../../modules/vpc"
  environment        = "prod"
  enable_nat_gateway = true
}

module "security" {
  source      = "../../modules/security"
  environment = "prod"
  vpc_id      = module.vpc.vpc_id
}

module "s3" {
  source      = "../../modules/s3"
  environment = "prod"
}

module "iam" {
  source               = "../../modules/iam"
  environment          = "prod"
  documents_bucket_arn = module.s3.documents_bucket_arn
}

module "ecr" {
  source      = "../../modules/ecr"
  environment = "prod"
}

module "alb" {
  source                = "../../modules/alb"
  environment           = "prod"
  vpc_id                = module.vpc.vpc_id
  public_subnet_ids     = module.vpc.public_subnet_ids
  alb_security_group_id = module.security.alb_sg_id
  acm_certificate_arn   = var.acm_certificate_arn
}

module "rds" {
  source                = "../../modules/rds"
  environment           = "prod"
  subnet_ids            = module.vpc.private_db_subnet_ids
  security_group_id     = module.security.rds_sg_id
  instance_class        = "db.t4g.small"
  multi_az              = true
  backup_retention_days = 7
}

module "ec2" {
  source                = "../../modules/ec2"
  environment           = "prod"
  instance_type         = "t3.small"
  subnet_ids            = module.vpc.private_app_subnet_ids
  security_group_id     = module.security.app_sg_id
  instance_profile_name = module.iam.ec2_instance_profile_name
  target_group_arns     = [module.alb.target_group_arn]
  min_size              = 2
  max_size              = 4
  desired_capacity      = 2
}

module "cloudfront" {
  source                               = "../../modules/cloudfront"
  environment                          = "prod"
  frontend_bucket_id                   = module.s3.frontend_bucket_id
  frontend_bucket_arn                  = module.s3.frontend_bucket_arn
  frontend_bucket_regional_domain_name = module.s3.frontend_bucket_regional_domain_name
}

module "monitoring" {
  source             = "../../modules/monitoring"
  environment        = "prod"
  log_retention_days = 30
  enable_alb_alarm   = true
  enable_rds_alarm   = true
  alb_arn_suffix     = module.alb.alb_arn_suffix
  rds_identifier     = module.rds.rds_identifier
}

output "alb_dns_name" {
  value = module.alb.alb_dns_name
}

output "cloudfront_domain" {
  value = module.cloudfront.cloudfront_domain_name
}
