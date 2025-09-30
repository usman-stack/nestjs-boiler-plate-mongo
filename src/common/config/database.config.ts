import type { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from './env.validation';

export const getDatabaseConfig = (configService: ConfigService<EnvironmentVariables>) => ({
  uri: configService.get('MONGODB_URI', { infer: true }),
  options: {
    retryWrites: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  },
});
