import type { IUser } from '../models/User.js';

export function sanitizeUser(user: IUser) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  delete obj.refreshTokenHashes;
  delete obj.verificationCode;
  delete obj.username;
  return obj;
}
