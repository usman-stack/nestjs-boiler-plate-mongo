import { ConfigModule, ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from './common/config/env.validation';
import { validationSchema } from './common/config/env.validation';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommonModule } from './common';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './modules';
import { getDatabaseConfig } from './common/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
        stripUnknown: true,
      },
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvironmentVariables>) => {
        const config = getDatabaseConfig(configService);
        return {
          uri: config.uri,
          ...config.options,
        };
      },
    }),
    CommonModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
