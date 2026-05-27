import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import {
  AdminUserQueryDto,
  AdminUpdateUserDto,
  AdminAuthorityQueryDto,
  AdminVerifyAuthorityDto,
  AdminCaseQueryDto,
  AdminAuditLogQueryDto,
} from './dto/admin.dto';
import { Roles } from '@shared/decorators/roles.decorator';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get platform statistics' })
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'List all users (admin)' })
  async listUsers(@Query() query: AdminUserQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user detail (admin)' })
  async getUserDetail(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.getUserDetail(BigInt(id));
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Update user (admin)' })
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminUpdateUserDto,
  ) {
    return this.adminService.updateUser(BigInt(id), dto);
  }

  @Patch('users/:id/suspend')
  @ApiOperation({ summary: 'Suspend user (admin)' })
  async suspendUser(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.suspendUser(BigInt(id));
  }

  @Patch('users/:id/activate')
  @ApiOperation({ summary: 'Activate user (admin)' })
  async activateUser(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.activateUser(BigInt(id));
  }

  @Get('authorities')
  @ApiOperation({ summary: 'List all authorities (admin)' })
  async listAuthorities(@Query() query: AdminAuthorityQueryDto) {
    return this.adminService.listAuthorities(query);
  }

  @Patch('authorities/:id/verify')
  @ApiOperation({ summary: 'Verify or unverify an authority (admin)' })
  async verifyAuthority(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminVerifyAuthorityDto,
  ) {
    return this.adminService.verifyAuthority(BigInt(id), dto);
  }

  @Get('cases')
  @ApiOperation({ summary: 'List all cases (admin)' })
  async listCases(@Query() query: AdminCaseQueryDto) {
    return this.adminService.listCases(query);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List audit logs (admin)' })
  async getAuditLogs(@Query() query: AdminAuditLogQueryDto) {
    return this.adminService.getAuditLogs(query);
  }
}