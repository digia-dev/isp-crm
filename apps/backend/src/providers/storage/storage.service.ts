import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient: Minio.Client;
  private readonly bucketName: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.configService.get<string>('MINIO_PORT', '9000'), 10),
      useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY', 'minioadmin'),
    });
    this.bucketName = this.configService.get<string>('STORAGE_BUCKET_NAME', 'isp-crm');
  }

  async onModuleInit() {
    const exists = await this.minioClient.bucketExists(this.bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(this.bucketName);
      this.logger.log(`Bucket "${this.bucketName}" created.`);
    }
  }

  async uploadFile(
    fileName: string,
    fileBuffer: Buffer,
    mimeType: string,
    category: string,
  ): Promise<{ filePath: string; fileName: string; fileSize: number }> {
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/\s+/g, '-');
    const storagePath = `${category}/${timestamp}-${sanitizedFileName}`;

    await this.minioClient.putObject(
      this.bucketName,
      storagePath,
      fileBuffer,
      fileBuffer.length,
      { 'Content-Type': mimeType },
    );

    return {
      filePath: storagePath,
      fileName: sanitizedFileName,
      fileSize: fileBuffer.length,
    };
  }

  async getFileUrl(filePath: string): Promise<string> {
    return this.minioClient.presignedGetObject(this.bucketName, filePath, 24 * 60 * 60); // 24h
  }
}
