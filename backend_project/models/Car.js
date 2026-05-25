const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    plateNumber: {
      type: String,
      required: [true, 'Please add a plate number'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    driverName: {
      type: String,
      required: [true, 'Please add driver name'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please add phone number'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Car', carSchema);
