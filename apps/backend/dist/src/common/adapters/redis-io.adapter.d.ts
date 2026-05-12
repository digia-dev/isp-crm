import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class RedisIoAdapter extends IoAdapter {
    private adapterConstructor;
    constructor(app: INestApplicationContext);
    connectToRedis(configService: ConfigService): Promise<void>;
    createIOServer(port: number, options?: ServerOptions): any;
}
