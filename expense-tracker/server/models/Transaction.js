const mongoose = require('mongoose');

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investments', 'Gift', 'Other Income'],
  expense: [
    'Food',
    'Rent',
    'Transport',
    'Utilities',
    'Health',
    'Entertainment',
    'Shopping',
    'Education',
    'Other',
  ],
};

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: { type: String, enum: ['income', 'expense'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: [0.01, 'Amount must be positive'] },
    category: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: function (v) {
          // `this` is the document; category must belong to the document's type
          return Boolean(CATEGORIES[this.type] && CATEGORIES[this.type].includes(v));
        },
        message: (props) => `"${props.value}" is not a valid category for this transaction type`,
      },
    },
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
Transaction.CATEGORIES = CATEGORIES;

module.exports = Transaction;
