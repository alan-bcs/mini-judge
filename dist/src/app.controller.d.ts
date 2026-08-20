import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
export declare class AppController {
    private readonly appService;
    private readonly prisma;
    constructor(appService: AppService, prisma: PrismaService);
    register(body: any): Promise<{
        id: string;
        username: string;
    }>;
    login(body: any): Promise<{
        id: string;
        username: string;
    }>;
}
