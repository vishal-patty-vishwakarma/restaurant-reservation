require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const User = require('./models/User');
const Table = require('./models/Table');

const seed = async () => {
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@restaurant.com',
    password: 'admin123',
    role: 'admin',
  });
  console.log('Admin created:', admin.email);

  const customer = await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'customer',
  });
  console.log('Customer created:', customer.email);

  const tablesData = [
    { tableNumber: 1, capacity: 2 },
    { tableNumber: 2, capacity: 2 },
    { tableNumber: 3, capacity: 4 },
    { tableNumber: 4, capacity: 4 },
    { tableNumber: 5, capacity: 4 },
    { tableNumber: 6, capacity: 6 },
    { tableNumber: 7, capacity: 6 },
    { tableNumber: 8, capacity: 8 },
  ];

  const tables = await Table.insertMany(tablesData);
  console.log(`${tables.length} tables created`);
};

const start = async () => {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected (in-memory)');

  await seed();

  console.log('\n--- Seeded Accounts ---');
  console.log('  Admin:    admin@restaurant.com / admin123');
  console.log('  Customer: john@example.com / password123\n');

  const app = require('./server');
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    console.log(`Frontend should run on http://localhost:5173`);
  });

  process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(0);
  });
};

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
