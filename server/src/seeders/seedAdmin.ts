import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';

export async function seedAdminAccount(): Promise<void> {
  const adminEmail = 'admin@local.dev';
  const existing = await User.findOne({ email: adminEmail });

  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    console.log(`[SeedAdmin] Admin account already exists: ${adminEmail}`);
    return;
  }

  const passwordHash = await bcrypt.hash('Admin123!', 10);
  await User.create({
    name: 'Platform Admin',
    email: adminEmail,
    passwordHash,
    role: 'admin',
    avatar: 'crown',
    bio: 'Local development administrator managing curriculum and analytics.',
    emailVerified: true,
    xp: 500,
    coins: 250,
    level: 'Advanced',
    adaptiveDifficulty: 'hard',
  });
  console.log(`[SeedAdmin] Created local dev admin: ${adminEmail} / Admin123!`);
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
