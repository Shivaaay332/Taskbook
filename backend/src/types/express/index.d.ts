import { User } from '@prisma/client';

// Yeh TypeScript ko batata hai ki Express ke andar Request mein 'user' nam ki property ho sakti hai
declare global {
  namespace Express {
    export interface Request {
      user?: Omit<User, 'passwordHash'>;
    }
  }
}