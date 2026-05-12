import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class StorageService implements OnModuleInit {
    private configService;
    private minioClient;
    private readonly bucketName;
    private readonly logger;
    constructor(configService: ConfigService);
    onModuleInit(): Promise<void>;
    uploadFile(fileName: string, fileBuffer: Buffer, mimeType: string, category: string): Promise<{
        filePath: string;
        fileName: string;
        fileSize: number;
    }>;
    getFileUrl(filePath: string): Promise<string>;
}
