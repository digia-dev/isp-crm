#!/bin/bash
# Backup script for ISP-CRM (PostgreSQL & MinIO)
# This script should be scheduled via cron, e.g., "0 2 * * * /path/to/backup.sh"

set -e

BACKUP_DIR="/var/backups/isp-crm"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
RETENTION_DAYS=30

mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting ISP-CRM backup..."

# 1. PostgreSQL Backup
DB_CONTAINER="isp-crm-db"
DB_USER="postgres"
DB_NAME="isp_crm"
DB_BACKUP_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz"

echo "Backing up PostgreSQL database..."
docker exec $DB_CONTAINER pg_dump -U $DB_USER -d $DB_NAME | gzip > "$DB_BACKUP_FILE"

# 2. MinIO Backup
# Assuming MinIO data is mounted at /data inside the minio container, or using a docker volume.
# We will create a tarball of the MinIO data volume.
MINIO_CONTAINER="isp-crm-minio"
MINIO_BACKUP_FILE="$BACKUP_DIR/minio_backup_$TIMESTAMP.tar.gz"

echo "Backing up MinIO storage..."
# Tar the /data directory from inside the minio container
docker run --rm --volumes-from $MINIO_CONTAINER -v "$BACKUP_DIR:/backup" alpine tar czf "/backup/minio_backup_$TIMESTAMP.tar.gz" -C / data

# 3. Clean up old backups
echo "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -type f -name "db_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -type f -name "minio_backup_*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "[$(date)] Backup completed successfully."
echo "Database Backup: $DB_BACKUP_FILE"
echo "MinIO Backup: $MINIO_BACKUP_FILE"
