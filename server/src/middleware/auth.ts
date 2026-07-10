import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/index.js';
import { db } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'edumaster-super-secret-key-12345';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
    email: string;
  };
}

export async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'No token provided, authorization denied' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string; email: string };
    
    // Verify the user exists in database
    const user = await db.findById(UserModel, 'users', decoded.id);
    if (!user) {
      res.status(401).json({ message: 'User no longer exists, authorization denied' });
      return;
    }

    req.user = {
      id: decoded.id,
      role: decoded.role || user.role,
      email: decoded.email || user.email
    };
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
}

export function adminMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Access denied, administrator role required' });
    return;
  }
  next();
}
