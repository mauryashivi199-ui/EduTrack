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
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

module "vpc" {
  source             = "../../modules/vpc"
  environment        = "dev"
  enable_nat_gateway = false
}

module "security" {
  source      = "../../modules/security"
  environment = "dev"
  vpc_id      = module.vpc.vpc_id
}

module "s3" {
  source      = "../../modules/s3"
  environment = "dev"
}

module "iam" {
  source               = "../../modules/iam"
  environment          = "dev"
  create_oidc_provider = true
  documents_bucket_arn = module.s3.documents_bucket_arn
}

module "ecr" {
  source      = "../../modules/ecr"
  environment = "dev"
}

module "alb" {
  source                = "../../modules/alb"
  environment           = "dev"
  vpc_id                = module.vpc.vpc_id
  public_subnet_ids     = module.vpc.public_subnet_ids
  alb_security_group_id = module.security.alb_sg_id
}

module "rds" {
  source                = "../../modules/rds"
  environment           = "dev"
  subnet_ids            = module.vpc.private_db_subnet_ids
  security_group_id     = module.security.rds_sg_id
  instance_class        = "db.t4g.micro"
  multi_az              = false
  backup_retention_days = 1
}

module "ec2" {
  source                = "../../modules/ec2"
  environment           = "dev"
  instance_type         = "t3.micro"
  subnet_ids            = module.vpc.public_subnet_ids
  security_group_id     = module.security.app_sg_id
  instance_profile_name = module.iam.ec2_instance_profile_name
  target_group_arns     = [module.alb.target_group_arn]
  min_size              = 1
  max_size              = 1
  desired_capacity      = 1
}

module "cloudfront" {
  source                               = "../../modules/cloudfront"
  environment                          = "dev"
  frontend_bucket_id                   = module.s3.frontend_bucket_id
  frontend_bucket_arn                  = module.s3.frontend_bucket_arn
  frontend_bucket_regional_domain_name = module.s3.frontend_bucket_regional_domain_name
}

module "monitoring" {
  source           = "../../modules/monitoring"
  environment      = "dev"
  enable_alb_alarm = true
  enable_rds_alarm = true
  alb_arn_suffix   = module.alb.alb_arn_suffix
  rds_identifier   = module.rds.rds_identifier
}

output "alb_dns_name" {
  value = module.alb.alb_dns_name
}

output "cloudfront_domain" {
  value = module.cloudfront.cloudfront_domain_name
}

output "github_oidc_role_arn" {
  value = module.iam.github_actions_role_arn
}
