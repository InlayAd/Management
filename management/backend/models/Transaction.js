const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Expense', 'Given', 'Taken'],
        required: true
    },
    amount: { type: Number, required: true },
    description: { type: String, required: true },
    category: { type: String, default: 'General' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', TransactionSchema);
