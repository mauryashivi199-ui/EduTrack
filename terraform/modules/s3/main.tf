variable "environment" {
  type = string
}

resource "aws_s3_bucket" "documents" {
  bucket = "edutrack-${var.environment}-documents-storage"
}

resource "aws_s3_bucket_public_access_block" "documents" {
  bucket                  = aws_s3_bucket.documents.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

output "documents_bucket_name" {
  value = aws_s3_bucket.documents.bucket
}
