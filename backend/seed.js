require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Table.deleteMany({});
    await Reservation.deleteMany({});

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

    console.log('\n--- Seed Complete ---');
    console.log('Admin login:  admin@restaurant.com / admin123');
    console.log('Customer login: john@example.com / password123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
