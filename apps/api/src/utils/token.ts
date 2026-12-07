import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

type TokenPayload = { id: string; email: string };

function isTokenPayload(
  payload: string | jwt.JwtPayload,
): payload is jwt.JwtPayload & TokenPayload {
  return (
    typeof payload === 'object' &&
    typeof payload.id === 'string' &&
    typeof payload.email === 'string'
  );
}

export function validateToken(token: string) {
  try {
    const validData = jwt.verify(token, JWT_SECRET);

    if (!isTokenPayload(validData)) {
      throw new Error('Invalid token payload');
    }

    return { id: validData.id, email: validData.email };
  } catch (error) {
    console.error('Error validating token:', error);
    throw new Error('Invalid token');
  }
}

export function generateToken(id: string, email: string) {
  try {
    const token = jwt.sign({ id, email }, JWT_SECRET, {
      expiresIn: '1w',
    });

    return token;
  } catch (error) {
    throw new Error('Failed to generate token');
  }
}
