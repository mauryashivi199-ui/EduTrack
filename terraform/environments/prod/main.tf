terraform {
  required_version = ">= 1.7.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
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

module "vpc" {
  source      = "../../modules/vpc"
  environment = "prod"
}

module "security" {
  source      = "../../modules/security"
  environment = "prod"
  vpc_id      = module.vpc.vpc_id
}

module "iam" {
  source      = "../../modules/iam"
  environment = "prod"
}

module "ecr" {
  source      = "../../modules/ecr"
  environment = "prod"
}

module "s3" {
  source      = "../../modules/s3"
  environment = "prod"
}

module "monitoring" {
  source             = "../../modules/monitoring"
  environment        = "prod"
  log_retention_days = 30
}
