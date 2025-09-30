import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import type { AuthService } from './auth.service';
import type {
  SignupDto,
  SigninDto,
  ForgotPasswordDto,
  VerifyEmailDto,
  ResetPasswordDto,
} from './dto';
import { JwtAuthGuard } from '../../../common/guards';
import { GetUser } from '../../../common/decorators';
import type { ApiResponse } from '../../../interfaces';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Register new user' })
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body(ValidationPipe) signupDto: SignupDto,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.authService.signup(signupDto);
  }

  @ApiOperation({ summary: 'Sign in user' })
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signin(@Body(ValidationPipe) signinDto: SigninDto): Promise<ApiResponse> {
    return this.authService.signin(signinDto);
  }

  @ApiOperation({ summary: 'Request password reset' })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body(ValidationPipe) forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @ApiOperation({ summary: 'Reset password' })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body(ValidationPipe) resetPasswordDto: ResetPasswordDto,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @ApiOperation({ summary: 'Verify email' })
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(
    @Body(ValidationPipe) verifyEmailDto: VerifyEmailDto,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.authService.verifyEmail(verifyEmailDto);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  async resendVerification(
    @Body('email') email: string,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.authService.resendVerification(email);
  }

  @ApiOperation({ summary: 'Get user profile' })
  @ApiBearerAuth()
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@GetUser('sub') userId: string): Promise<ApiResponse> {
    return this.authService.getProfile(userId);
  }
}
