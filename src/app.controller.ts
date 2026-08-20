import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService
  ) {}

  @Post('auth/register')
  async register(@Body() body: any) {
    const { username, password } = body;
    if (!username || !password) throw new BadRequestException('Missing fields');
    
    // Quick mock register
    const user = await this.prisma.user.create({
      data: {
        name: username,
        email: `${username}@mock.com`,
        passwordHash: password
      }
    });
    return { id: user.id, username: user.name };
  }

  @Post('auth/login')
  async login(@Body() body: any) {
    const { username, password } = body;
    const user = await this.prisma.user.findFirst({
      where: { name: username, passwordHash: password }
    });
    if (!user) throw new BadRequestException('Invalid credentials');
    return { id: user.id, username: user.name };
  }
}
