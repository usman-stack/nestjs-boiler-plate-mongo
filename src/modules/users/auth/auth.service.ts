import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import type { Model } from 'mongoose';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import type { JwtService } from '@nestjs/jwt';

import type {
  ForgotPasswordDto,
  ResetPasswordDto,
  SigninDto,
  SignupDto,
  VerifyEmailDto,
} from './dto';
import type { EmailService } from '../../../common/services';
import { User } from '../schemas/user.schema';
import type { ApiResponse, AuthResponse, JwtPayload, UserResponse } from '../../../interfaces';
import type { EnvironmentVariables } from '../../../common/config/env.validation';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {}

  async signup(signupDto: SignupDto): Promise<ApiResponse<{ message: string }>> {
    const { email, password, role } = signupDto;
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const emailVerificationToken = randomBytes(32).toString('hex');

    const newUser = new this.userModel({
      email,
      password: hashedPassword,
      role,
      isEmailVerified: false,
      emailVerificationToken,
    });

    await newUser.save();

    this.logger.log(`New user registered: ${email} with role: ${role}`);

    return {
      success: true,
      message: 'Account created successfully. Please check your email to verify your account.',
    };
  }

  async signin(signinDto: SigninDto): Promise<ApiResponse<AuthResponse>> {
    const { email, password } = signinDto;

    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_EXPIRES_IN', { infer: true }),
    });

    this.logger.log(`User signed in: ${email}`);

    return {
      success: true,
      message: 'Signed in successfully',
      data: {
        access_token: accessToken,
        user: {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        },
      },
    };
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ApiResponse<{ message: string }>> {
    const { email } = forgotPasswordDto;

    const user = await this.userModel.findOne({ email });
    if (!user) {
      return {
        success: true,
        message: 'If an account with that email exists, we have sent a password reset link.',
      };
    }

    const resetToken = randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000);

    await this.userModel.updateOne(
      { _id: user._id },
      { passwordResetToken: resetToken, passwordResetExpires: resetExpires },
    );

    try {
      await this.emailService.sendPasswordResetEmail(email, resetToken);
      this.logger.log(`Password reset email sent to: ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${email}`, error);
      throw new BadRequestException('Failed to send password reset email');
    }

    return {
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.',
    };
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<ApiResponse<{ message: string }>> {
    const { token, newPassword } = resetPasswordDto;

    const user = await this.userModel.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await this.userModel.updateOne(
      { _id: user._id },
      {
        password: hashedPassword,
        $unset: { passwordResetToken: 1, passwordResetExpires: 1 },
      },
    );

    this.logger.log(`Password reset successful for user: ${user.email}`);

    return {
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    };
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<ApiResponse<{ message: string }>> {
    const { token } = verifyEmailDto;

    const user = await this.userModel.findOne({
      emailVerificationToken: token,
    });
    if (!user) {
      throw new BadRequestException('Invalid verification token');
    }

    if (user.isEmailVerified) {
      return {
        success: true,
        message: 'Email is already verified',
      };
    }

    await this.userModel.updateOne(
      { _id: user._id },
      { isEmailVerified: true, $unset: { emailVerificationToken: 1 } },
    );

    this.logger.log(`Email verified for user: ${user.email}`);

    return {
      success: true,
      message: 'Email verified successfully. You can now sign in.',
    };
  }

  async resendVerification(email: string): Promise<ApiResponse<{ message: string }>> {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    const emailVerificationToken = randomBytes(32).toString('hex');

    await this.userModel.updateOne({ _id: user._id }, { emailVerificationToken });

    try {
      await this.emailService.sendVerificationEmail(email, emailVerificationToken);
      this.logger.log(`Verification email resent to: ${email}`);
    } catch (error) {
      this.logger.error(`Failed to resend verification email to ${email}`, error);
      throw new BadRequestException('Failed to send verification email');
    }

    return {
      success: true,
      message: 'Verification email sent successfully.',
    };
  }

  async getProfile(userId: string): Promise<ApiResponse<UserResponse>> {
    const user = await this.userModel
      .findById(userId)
      .select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        createdAt: (user as unknown as Document & { createdAt: Date }).createdAt,
      },
    };
  }
}
