terraform {
  required_version = ">= 1.7.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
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
  source      = "../../modules/vpc"
  environment = "staging"
}

module "security" {
  source      = "../../modules/security"
  environment = "staging"
  vpc_id      = module.vpc.vpc_id
}

module "iam" {
  source      = "../../modules/iam"
  environment = "staging"
}

module "ecr" {
  source      = "../../modules/ecr"
  environment = "staging"
}

module "s3" {
  source      = "../../modules/s3"
  environment = "staging"
}

module "monitoring" {
  source      = "../../modules/monitoring"
  environment = "staging"
}
