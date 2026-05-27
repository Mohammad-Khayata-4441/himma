import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { TokenResponseDto, AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private get db() {
    return this.prismaService.client;
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existingUser = await this.db.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('This email is already registered');
    }

    const saltRounds = this.configService.get<number>('bcrypt.saltRounds', 10);
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    const cityId = dto.cityId ? BigInt(dto.cityId) : undefined;
    const neighborhoodId = dto.neighborhoodId ? BigInt(dto.neighborhoodId) : undefined;

    if (cityId) {
      const city = await this.db.city.findUnique({ where: { id: cityId } });
      if (!city) {
        throw new BadRequestException('City not found');
      }
    }

    if (neighborhoodId) {
      const neighborhood = await this.db.neighborhood.findUnique({
        where: { id: neighborhoodId },
      });
      if (!neighborhood) {
        throw new BadRequestException('Neighborhood not found');
      }
      if (neighborhood.cityId !== cityId) {
        throw new BadRequestException('Neighborhood does not belong to the specified city');
      }
    }

    const user = await this.db.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
        phone: dto.phone,
        role: 'user',
        cityId,
        neighborhoodId,
        emailVerifiedAt: null,
      },
    });

    const tokens = await this.generateTokens(user.id, user.role);
    return this.buildAuthResponse(user, tokens);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.db.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been suspended');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, user.role);
    return this.buildAuthResponse(user, tokens);
  }

  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    const storedToken = await this.db.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (new Date() > storedToken.expiresAt) {
      await this.db.refreshToken.update({
        where: { id: storedToken.id },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Refresh token has expired');
    }

    if (!storedToken.user.isActive) {
      throw new UnauthorizedException('Your account has been suspended');
    }

    await this.db.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    const tokens = await this.generateTokens(
      storedToken.user.id,
      storedToken.user.role,
    );
    return tokens;
  }

  async logout(userId: bigint, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.db.refreshToken.updateMany({
        where: { userId, token: refreshToken, isRevoked: false },
        data: { isRevoked: true },
      });
    } else {
      await this.db.refreshToken.updateMany({
        where: { userId, isRevoked: false },
        data: { isRevoked: true },
      });
    }
  }

  async changePassword(
    userId: bigint,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.db.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const saltRounds = this.configService.get<number>('bcrypt.saltRounds', 10);
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    await this.db.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    await this.db.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  private async generateTokens(
    userId: bigint,
    role: string,
  ): Promise<TokenResponseDto> {
    const jwtSecret = this.configService.get<string>('jwt.secret')!;
    const jwtExpiresIn = this.configService.get<string>('jwt.expiresIn')!;
    const refreshSecret = this.configService.get<string>('jwt.refreshSecret')!;
    const refreshExpiresIn = this.configService.get<string>('jwt.refreshExpiresIn')!;

    const payload = { sub: userId.toString(), role };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: jwtSecret,
      expiresIn: jwtExpiresIn as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: refreshSecret,
      expiresIn: refreshExpiresIn as any,
    });

    const decodedRefresh = this.jwtService.decode(refreshToken) as { exp: number };
    const refreshExpiresAt = new Date(decodedRefresh.exp * 1000);

    await this.db.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt: refreshExpiresAt,
      },
    });

    const decodedAccess = this.jwtService.decode(accessToken) as { exp: number };
    const expiresIn = decodedAccess.exp - Math.floor(Date.now() / 1000);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  private buildAuthResponse(
    user: {
      id: bigint;
      fullName: string;
      email: string;
      role: string;
      phone: string | null;
      cityId: bigint | null;
      neighborhoodId: bigint | null;
      emailVerifiedAt: Date | null;
    },
    tokens: TokenResponseDto,
  ): AuthResponseDto {
    return {
      user: {
        id: user.id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        cityId: user.cityId?.toString() ?? null,
        neighborhoodId: user.neighborhoodId?.toString() ?? null,
        emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
      },
      tokens,
    };
  }
}