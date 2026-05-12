import { PrismaService } from '../../database/prisma.service';
export declare class RolesController {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        _count: {
            users: number;
        };
    } & {
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        description: string | null;
        permissions: import("@prisma/client/runtime/library").JsonValue;
    })[]>;
}
