import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

@Injectable()
export class AuthorityContextGuard implements CanActivate {
  constructor(private readonly prismaService: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.role === 'admin') {
      return true;
    }

    const authorityId = request.params?.authorityId ?? request.body?.authorityId ?? request.query?.authorityId;

    if (!authorityId) {
      throw new ForbiddenException('Authority context required');
    }

    const membership = await this.prismaService.client.authorityMember.findUnique({
      where: {
        authorityId_userId: {
          authorityId: BigInt(authorityId),
          userId: BigInt(user.sub),
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this authority');
    }

    request.authorityId = authorityId;
    request.authorityMemberRole = membership.memberRole;

    return true;
  }
}