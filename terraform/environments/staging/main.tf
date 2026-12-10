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
  environment        = "staging"
  enable_nat_gateway = true
}

module "security" {
  source      = "../../modules/security"
  environment = "staging"
  vpc_id      = module.vpc.vpc_id
}

module "s3" {
  source      = "../../modules/s3"
  environment = "staging"
}

module "iam" {
  source               = "../../modules/iam"
  environment          = "staging"
  documents_bucket_arn = module.s3.documents_bucket_arn
}

module "ecr" {
  source      = "../../modules/ecr"
  environment = "staging"
}

module "alb" {
  source                = "../../modules/alb"
  environment           = "staging"
  vpc_id                = module.vpc.vpc_id
  public_subnet_ids     = module.vpc.public_subnet_ids
  alb_security_group_id = module.security.alb_sg_id
}

module "rds" {
  source                = "../../modules/rds"
  environment           = "staging"
  subnet_ids            = module.vpc.private_db_subnet_ids
  security_group_id     = module.security.rds_sg_id
  instance_class        = "db.t4g.micro"
  multi_az              = false
  backup_retention_days = 3
}

module "ec2" {
  source                = "../../modules/ec2"
  environment           = "staging"
  instance_type         = "t3.small"
  subnet_ids            = module.vpc.private_app_subnet_ids
  security_group_id     = module.security.app_sg_id
  instance_profile_name = module.iam.ec2_instance_profile_name
  target_group_arns     = [module.alb.target_group_arn]
  min_size              = 1
  max_size              = 2
  desired_capacity      = 1
}

module "cloudfront" {
  source                               = "../../modules/cloudfront"
  environment                          = "staging"
  frontend_bucket_id                   = module.s3.frontend_bucket_id
  frontend_bucket_arn                  = module.s3.frontend_bucket_arn
  frontend_bucket_regional_domain_name = module.s3.frontend_bucket_regional_domain_name
}

module "monitoring" {
  source           = "../../modules/monitoring"
  environment      = "staging"
  enable_alb_alarm = true
  enable_rds_alarm = true
  alb_arn_suffix   = module.alb.alb_arn_suffix
  rds_identifier   = module.rds.rds_identifier
}
