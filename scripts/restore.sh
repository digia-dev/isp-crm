#!/bin/bash
# Restore script for ISP-CRM (PostgreSQL & MinIO)
# Usage: ./restore.sh <TIMESTAMP>
# Example: ./restore.sh 20260512_134000

set -e

if [ -z "$1" ]; then
  echo "Error: Missing timestamp argument."
  echo "Usage: ./restore.sh <TIMESTAMP>"
  exit 1
fi

TIMESTAMP=$1
BACKUP_DIR="/var/backups/isp-crm"
DB_BACKUP_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz"
MINIO_BACKUP_FILE="$BACKUP_DIR/minio_backup_$TIMESTAMP.tar.gz"

if [ ! -f "$DB_BACKUP_FILE" ]; then
  echo "Error: Database backup file not found: $DB_BACKUP_FILE"
  exit 1
fi

if [ ! -f "$MINIO_BACKUP_FILE" ]; then
  echo "Error: MinIO backup file not found: $MINIO_BACKUP_FILE"
  exit 1
fi

echo "[$(date)] Starting ISP-CRM disaster recovery restoration..."

# Stop backend and frontend to prevent data modification during restore
echo "Stopping backend and frontend services..."
docker-compose stop backend frontend

# 1. PostgreSQL Restore
DB_CONTAINER="isp-crm-db"
DB_USER="postgres"
DB_NAME="isp_crm"

echo "Restoring PostgreSQL database..."
# Drop and recreate database to ensure clean state
docker exec $DB_CONTAINER psql -U $DB_USER -c "DROP DATABASE IF EXISTS $DB_NAME;"
docker exec $DB_CONTAINER psql -U $DB_USER -c "CREATE DATABASE $DB_NAME;"

# Decompress and restore
zcat "$DB_BACKUP_FILE" | docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME

# 2. MinIO Restore
MINIO_CONTAINER="isp-crm-minio"

echo "Restoring MinIO storage..."
# Clean existing data and extract backup
docker exec $MINIO_CONTAINER sh -c "rm -rf /data/*"
docker run --rm --volumes-from $MINIO_CONTAINER -v "$BACKUP_DIR:/backup" alpine tar xzf "/backup/minio_backup_$TIMESTAMP.tar.gz" -C /

# Restart all services
echo "Starting all services..."
docker-compose start backend frontend

echo "[$(date)] Restoration completed successfully."
