variable "environment" {
  type = string
}

variable "github_repo" {
  type    = string
  default = "mauryashivi199-ui/EduTrack"
}

variable "create_oidc_provider" {
  type    = bool
  default = false
}

variable "documents_bucket_arn" {
  type    = string
  default = "*"
}

resource "aws_iam_role" "ec2_app_role" {
  name = "edutrack-${var.environment}-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ssm_core" {
  role       = aws_iam_role.ec2_app_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

resource "aws_iam_role_policy_attachment" "ecr_readonly" {
  role       = aws_iam_role.ec2_app_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

resource "aws_iam_role_policy" "app_secrets_s3" {
  name = "edutrack-${var.environment}-app-policy"
  role = aws_iam_role.ec2_app_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
        Resource = var.documents_bucket_arn == "*" ? "*" : "${var.documents_bucket_arn}/*"
      }
    ]
  })
}

resource "aws_iam_instance_profile" "ec2_app_profile" {
  name = "edutrack-${var.environment}-ec2-profile"
  role = aws_iam_role.ec2_app_role.name
}

resource "aws_iam_openid_connect_provider" "github" {
  count           = var.create_oidc_provider ? 1 : 0
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
}

resource "aws_iam_role" "github_actions_ecr" {
  count = var.create_oidc_provider ? 1 : 0
  name  = "edutrack-${var.environment}-github-ecr-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Federated = aws_iam_openid_connect_provider.github[0].arn
      }
      Action = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
        }
        StringLike = {
          "token.actions.githubusercontent.com:sub" = "repo:${var.github_repo}:*"
        }
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "github_ecr_power" {
  count      = var.create_oidc_provider ? 1 : 0
  role       = aws_iam_role.github_actions_ecr[0].name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser"
}

output "ec2_role_name" {
  value = aws_iam_role.ec2_app_role.name
}

output "ec2_instance_profile_name" {
  value = aws_iam_instance_profile.ec2_app_profile.name
}

output "github_actions_role_arn" {
  value = var.create_oidc_provider ? aws_iam_role.github_actions_ecr[0].arn : ""
}
