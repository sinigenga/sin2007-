const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    parkingRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingRecord',
      required: [true, 'Please add a parking record'],
    },
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car',
      required: [true, 'Please add a car'],
    },
    amountPaid: {
      type: Number,
      required: [true, 'Please add amount paid'],
      min: [0, 'Amount must be positive'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
    duration: {
      type: Number, // in minutes
      required: true,
    },
    ratePerHour: {
      type: Number,
      default: 500, // 500 RWF per hour
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
