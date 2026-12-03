variable "environment" {
  type = string
}

variable "subnet_ids" {
  type = list(string)
}

variable "security_group_id" {
  type = string
}

variable "instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "multi_az" {
  type    = bool
  default = false
}

variable "backup_retention_days" {
  type    = number
  default = 1
}

resource "random_password" "db" {
  length  = 24
  special = false
}

resource "aws_secretsmanager_secret" "db_credentials" {
  name_prefix = "edutrack-${var.environment}-db-"
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    username = "edutrack_app"
    password = random_password.db.result
    dbname   = "edutrack_db"
  })
}

resource "aws_db_subnet_group" "postgres" {
  name       = "edutrack-${var.environment}-db-subnets"
  subnet_ids = var.subnet_ids
}

resource "aws_db_instance" "postgres" {
  identifier              = "edutrack-${var.environment}-postgres"
  engine                  = "postgres"
  engine_version          = "16"
  instance_class          = var.instance_class
  allocated_storage       = 20
  max_allocated_storage   = 100
  storage_encrypted       = true
  db_name                 = "edutrack_db"
  username                = "edutrack_app"
  password                = random_password.db.result
  multi_az                = var.multi_az
  publicly_accessible     = false
  db_subnet_group_name    = aws_db_subnet_group.postgres.name
  vpc_security_group_ids  = [var.security_group_id]
  backup_retention_period = var.backup_retention_days
  skip_final_snapshot     = var.environment != "prod"

  tags = {
    Name        = "edutrack-${var.environment}-rds"
    Environment = var.environment
  }
}

output "rds_endpoint" {
  value = aws_db_instance.postgres.endpoint
}

output "rds_identifier" {
  value = aws_db_instance.postgres.identifier
}

output "db_secret_arn" {
  value = aws_secretsmanager_secret.db_credentials.arn
}
