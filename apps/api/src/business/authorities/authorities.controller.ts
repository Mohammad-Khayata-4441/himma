import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthoritiesService } from './authorities.service';
import {
  CreateAuthorityDto,
  UpdateAuthorityDto,
  VerifyAuthorityDto,
  AddAuthorityMemberDto,
  AuthorityQueryDto,
} from './dto/authority.dto';
import { Public } from '@shared/decorators/public.decorator';
import { Roles } from '@shared/decorators/roles.decorator';

@ApiTags('Authorities')
@Controller('authorities')
export class AuthoritiesController {
  constructor(private readonly authoritiesService: AuthoritiesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all authorities (public)' })
  async findAll(@Query() query: AuthorityQueryDto) {
    return this.authoritiesService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get authority by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.authoritiesService.findById(BigInt(id));
  }

  @Post()
  @ApiBearerAuth()
  @Roles('admin')
  @ApiOperation({ summary: 'Create a new authority (admin only)' })
  async create(@Body() dto: CreateAuthorityDto) {
    return this.authoritiesService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles('admin')
  @ApiOperation({ summary: 'Update authority (admin only)' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAuthorityDto,
  ) {
    return this.authoritiesService.update(BigInt(id), dto as Record<string, unknown>);
  }

  @Patch(':id/verify')
  @ApiBearerAuth()
  @Roles('admin')
  @ApiOperation({ summary: 'Verify or unverify an authority (admin only)' })
  async verify(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: VerifyAuthorityDto,
  ) {
    return this.authoritiesService.verify(BigInt(id), dto.isVerified);
  }

  @Post(':id/members')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add member to authority' })
  async addMember(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddAuthorityMemberDto,
  ) {
    return this.authoritiesService.addMember(BigInt(id), BigInt(dto.userId), dto.memberRole);
  }

  @Delete(':id/members/:userId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove member from authority' })
  async removeMember(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return this.authoritiesService.removeMember(BigInt(id), BigInt(userId));
  }

  @Patch(':id/members/:userId/role')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update member role' })
  async updateMemberRole(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: { memberRole: 'admin' | 'manager' | 'member' },
  ) {
    return this.authoritiesService.updateMemberRole(BigInt(id), BigInt(userId), dto.memberRole);
  }
}