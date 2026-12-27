import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';

export async function seedAdminAccount(): Promise<void> {
  const adminUsername = env.adminUsername.trim().toLowerCase();
  const adminPassword = env.adminPassword;
  if (!adminUsername || !adminPassword) {
    throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured to seed the admin account.');
  }

  await User.deleteMany({
    $or: [
      { email: { $in: ['admin@local.dev', 'student@local.dev', 'liam.learner@local.dev'] } },
      { role: 'admin', username: { $ne: adminUsername } },
    ],
  });

  const emailTag = crypto.createHash('sha256').update(adminUsername).digest('hex').slice(0, 16);
  const email = `admin-${emailTag}@accounts.lexiquest.invalid`;
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await User.findOneAndUpdate(
    { username: adminUsername },
    {
      $set: {
        username: adminUsername,
        name: 'LexiQuest Admin',
        email,
        passwordHash,
        role: 'admin',
        avatar: 'crown',
        bio: 'Managing the LexiQuest learning atlas.',
        emailVerified: true,
        level: 'Advanced',
        adaptiveDifficulty: 'hard',
      },
      $setOnInsert: { xp: 0, coins: 0 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
  console.log('[SeedAdmin] Admin account is ready.');
}

async function run(): Promise<void> {
  try {
    await connectDatabase();
    await seedAdminAccount();
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('[SeedAdmin] Failed:', error);
    process.exit(1);
  }
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('seedAdmin.ts') || process.argv[1].endsWith('seedAdmin.js'));

if (isDirectRun) {
  run();
}
