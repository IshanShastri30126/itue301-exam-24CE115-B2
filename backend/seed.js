require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('[SEED] Connected to MongoDB');

  // Seed at least 3 hubs (one with isOperational: false)
  const existingHubs = await Hub.countDocuments();
  if (existingHubs === 0) {
    await Hub.insertMany([
      { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Surat Diamond Hub', city: 'Surat', pincode: '395003', isOperational: true },
      { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Rajkot Maintenance Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
    ]);
    console.log('[SEED] Inserted 4 hubs (1 non-operational)');
  } else {
    console.log(`[SEED] Hubs already present (${existingHubs}), skipping hub insert`);
  }

  // Seed an agent account directly in MongoDB (register endpoint ignores role)
  const agentEmail = 'agent@swiftparcel.in';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('agent123', 10);
    await Customer.create({
      name: 'Ravi Patel (Agent)',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('[SEED] Created agent account: agent@swiftparcel.in / agent123');
  } else {
    console.log('[SEED] Agent account already exists');
  }

  // Seed a demo customer account
  const customerEmail = 'customer@swiftparcel.in';
  const existingCustomer = await Customer.findOne({ email: customerEmail });
  if (!existingCustomer) {
    const hashedPassword = await bcrypt.hash('customer123', 10);
    await Customer.create({
      name: 'Aarav Shah',
      email: customerEmail,
      password: hashedPassword,
      phone: '9898989898',
      role: 'customer',
    });
    console.log('[SEED] Created customer account: customer@swiftparcel.in / customer123');
  } else {
    console.log('[SEED] Customer account already exists');
  }

  // Seed an admin account
  const adminEmail = 'admin@swiftparcel.in';
  const existingAdmin = await Customer.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Customer.create({
      name: 'System Admin',
      email: adminEmail,
      password: hashedPassword,
      phone: '9999999999',
      role: 'admin',
    });
    console.log('[SEED] Created admin account: admin@swiftparcel.in / admin123');
  } else {
    console.log('[SEED] Admin account already exists');
  }

  await mongoose.disconnect();
  console.log('[SEED] Done');
};

seedData().catch((err) => {
  console.error('[SEED] Error:', err);
  process.exit(1);
});
