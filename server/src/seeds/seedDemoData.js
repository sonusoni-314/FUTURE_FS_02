const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Lead = require('../models/Lead');
const Admin = require('../models/Admin');

dotenv.config();

const demoLeads = [
  {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    source: 'Website Contact Form',
    status: 'new',
    notes: [
      {
        text: 'Requested pricing details for social media management.',
        createdBy: 'System Seeder',
      },
    ],
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    source: 'Landing Page Campaign',
    status: 'contacted',
    notes: [
      {
        text: 'Intro call completed. Waiting for project scope document.',
        createdBy: 'System Seeder',
      },
    ],
  },
  {
    name: 'Rohan Verma',
    email: 'rohan.verma@example.com',
    source: 'Referral',
    status: 'converted',
    notes: [
      {
        text: 'Converted to monthly retainer client.',
        createdBy: 'System Seeder',
      },
    ],
  },
  {
    name: 'Neha Gupta',
    email: 'neha.gupta@example.com',
    source: 'Website Contact Form',
    status: 'new',
    notes: [],
  },
  {
    name: 'Kabir Singh',
    email: 'kabir.singh@example.com',
    source: 'Instagram DM',
    status: 'contacted',
    notes: [
      {
        text: 'Follow-up sent with proposal deck.',
        createdBy: 'System Seeder',
      },
    ],
  },
];

const seed = async () => {
  try {
    await connectDB();

    await Lead.deleteMany({});

    const createdLeads = await Lead.insertMany(demoLeads);

    const adminEmail = process.env.DEMO_ADMIN_EMAIL || 'admin@mini-crm.local';
    const adminPassword = process.env.DEMO_ADMIN_PASSWORD || 'Admin@12345';
    const adminName = process.env.DEMO_ADMIN_NAME || 'Demo Admin';

    let admin = await Admin.findOne({ email: adminEmail.toLowerCase() });

    if (!admin) {
      admin = await Admin.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
      });
    }

    console.log(`Seed complete. Leads inserted: ${createdLeads.length}`);
    console.log('Demo admin login credentials:');
    console.log(`Email: ${admin.email}`);
    console.log(`Password: ${adminPassword}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();
