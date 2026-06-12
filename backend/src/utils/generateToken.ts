import jwt from 'jsonwebtoken';

export const generateToken = (userId: string): string => {
  // We use the JWT_SECRET from our .env file
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  // Sign and return the token containing the user's ID
  return jwt.sign({ id: userId }, secret, {
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
  });
};