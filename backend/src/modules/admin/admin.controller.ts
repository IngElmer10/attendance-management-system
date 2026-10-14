import { Body, Controller, Get, Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiAuthGuard, AuthRoleGuard, RequireRoles } from '../auth/auth.guard.js';
import { AdminService, type ExcelUpload } from './admin.service.js';

@UseGuards(ApiAuthGuard, AuthRoleGuard)
@RequireRoles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Post('import/students')
  @UseInterceptors(FileInterceptor('file'))
  importStudentsFromExcel(@UploadedFile() file: ExcelUpload) {
    return this.adminService.importStudentsFromExcel(file);
  }

  @Post('import/sessions')
  @UseInterceptors(FileInterceptor('file'))
  importSessionsFromExcel(@UploadedFile() file: ExcelUpload) {
    return this.adminService.importSessionsFromExcel(file);
  }

  @Get('students')
  getStudents(@Query('search') search = '') {
    return this.adminService.getStudents(search);
  }

  @Get('attendance')
  getAttendance(@Query('date') date?: string, @Query('search') search?: string) {
    return this.adminService.getAttendanceOverview({ date, search });
  }

  @Put('attendance/:sessionId/:studentId')
  updateAttendance(
    @Param('sessionId') sessionId: string,
    @Param('studentId') studentId: string,
    @Body() dto: { status: string },
  ) {
    return this.adminService.updateAttendance(sessionId, studentId, dto.status);
  }

  @Get('activities')
  getActivities(@Query('date') date?: string, @Query('search') search?: string) {
    return this.adminService.getActivities({ date, search });
  }
}
