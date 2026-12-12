import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { AdminLoginInput } from './admin-login.input.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(AuthGuard('local'))
  @Post('login')
  async login(@Request() request: any) {
    return this.authService.login(request.user);
  }

  @ApiUnauthorizedResponse({ description: 'Wrong login or password.' })
  @Post('admin/login')
  async loginAdmin(@Body() input: AdminLoginInput) {
    return this.authService.loginAdmin(input.username, input.password);
  }
}
