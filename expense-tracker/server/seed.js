/**
 * Seed script: creates a demo user and ~6 months of sample transactions.
 *
 *   npm run seed
 *
 * Safe to re-run: it only deletes/recreates the demo user's own data.
 * Login afterwards with  demo@example.com / demo1234
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

const DEMO = { name: 'Demo User', email: 'demo@example.com', password: 'demo1234' };
const MONTHS = 6;

// Small deterministic PRNG so every run produces the same data
let seed = 42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const between = (min, max) => Math.round((min + rand() * (max - min)) * 100) / 100;
const pickOne = (arr) => arr[Math.floor(rand() * arr.length)];

function buildTransactions(userId) {
  const now = new Date();
  const out = [];

  const add = (type, title, amount, category, date, note = '') => {
    if (date > now) return; // never create future-dated records
    out.push({ user: userId, type, title, amount, category, date, note });
  };

  for (let i = MONTHS - 1; i >= 0; i--) {
    const y = new Date(now.getFullYear(), now.getMonth() - i, 1).getFullYear();
    const m = new Date(now.getFullYear(), now.getMonth() - i, 1).getMonth();
    const day = (d) => new Date(y, m, d, 12, 0, 0);

    // Income
    add('income', 'Monthly salary', 3200, 'Salary', day(1), 'Paid by employer');
    if (rand() > 0.5) add('income', 'Freelance project', between(250, 900), 'Freelance', day(12));
    if (rand() > 0.7) add('income', 'Dividends', between(40, 120), 'Investments', day(20));

    // Fixed expenses
    add('expense', 'Apartment rent', 950, 'Rent', day(2));
    add('expense', 'Electricity bill', between(45, 95), 'Utilities', day(8));
    add('expense', 'Internet', 35, 'Utilities', day(8));

    // Variable expenses
    for (let k = 0; k < 6; k++) {
      add('expense', pickOne(['Groceries', 'Supermarket', 'Restaurant', 'Coffee shop', 'Takeaway']),
        between(8, 85), 'Food', day(3 + k * 4 + Math.floor(rand() * 3)));
    }
    for (let k = 0; k < 3; k++) {
      add('expense', pickOne(['Fuel', 'Taxi', 'Metro card', 'Bus pass']),
        between(6, 45), 'Transport', day(4 + k * 9));
    }
    if (rand() > 0.4) add('expense', pickOne(['Movie night', 'Streaming subscription', 'Concert']), between(12, 60), 'Entertainment', day(15));
    if (rand() > 0.5) add('expense', pickOne(['Clothes', 'Headphones', 'Home supplies']), between(25, 140), 'Shopping', day(18));
    if (rand() > 0.7) add('expense', pickOne(['Pharmacy', 'Dentist', 'Gym membership']), between(15, 80), 'Health', day(22));
    if (rand() > 0.8) add('expense', 'Online course', between(20, 90), 'Education', day(25));
  }
  return out;
}

async function run() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in server/.env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to ${mongoose.connection.name}`);

  // Remove any previous demo data
  const existing = await User.findOne({ email: DEMO.email });
  if (existing) {
    const del = await Transaction.deleteMany({ user: existing._id });
    await existing.deleteOne();
    console.log(`Removed old demo user and ${del.deletedCount} transactions`);
  }

  const user = await User.create(DEMO); // password is hashed by the model hook
  const docs = buildTransactions(user._id);
  await Transaction.insertMany(docs); // runs schema validation, including category rules

  const income = docs.filter((d) => d.type === 'income').reduce((a, d) => a + d.amount, 0);
  const expense = docs.filter((d) => d.type === 'expense').reduce((a, d) => a + d.amount, 0);

  console.log(`Created ${docs.length} transactions`);
  console.log(`  income  ${income.toFixed(2)}`);
  console.log(`  expense ${expense.toFixed(2)}`);
  console.log(`\nLogin:  ${DEMO.email}  /  ${DEMO.password}`);
}

run()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
