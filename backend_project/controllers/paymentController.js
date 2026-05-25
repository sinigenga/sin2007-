const Payment = require('../models/Payment');
const ParkingRecord = require('../models/ParkingRecord');
const Car = require('../models/Car');

// Calculate parking fee (500 RWF per hour, minimum charge for less than 1 hour)
const calculateFee = (durationMinutes, ratePerHour = 500) => {
  if (durationMinutes === 0) {
    return ratePerHour; // Minimum charge
  }

  const hours = durationMinutes / 60;
  const roundedHours = Math.ceil(hours); // Round up to nearest hour

  return roundedHours * ratePerHour;
};

// @desc    Create a new payment
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res) => {
  try {
    const { parkingRecordId, carId } = req.body;

    if (!parkingRecordId || !carId) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide parking record and car ID' });
    }

    const record = await ParkingRecord.findById(parkingRecordId);

    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking record not found' });
    }

    if (!record.duration) {
      return res.status(400).json({
        success: false,
        message: 'Parking record must have exit time to create payment',
      });
    }

    const amountPaid = calculateFee(record.duration);

    const payment = await Payment.create({
      parkingRecordId,
      carId,
      amountPaid,
      duration: record.duration,
      paymentDate: new Date(),
    });

    const populatedPayment = await payment.populate(['parkingRecordId', 'carId']);

    res.status(201).json({
      success: true,
      data: populatedPayment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate(['parkingRecordId', 'carId'])
      .sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private
exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate([
      'parkingRecordId',
      'carId',
    ]);

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: 'Payment not found' });
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update payment
// @route   PUT /api/payments/:id
// @access  Private
exports.updatePayment = async (req, res) => {
  try {
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: 'Payment not found' });
    }

    payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    const populatedPayment = await payment.populate(['parkingRecordId', 'carId']);

    res.status(200).json({
      success: true,
      data: populatedPayment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: 'Payment not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Payment deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get daily parking payment report
// @route   GET /api/payments/report/daily
// @access  Private
exports.getDailyReport = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const payments = await Payment.find({
      paymentDate: { $gte: today, $lt: tomorrow },
    })
      .populate({
        path: 'parkingRecordId',
        populate: { path: 'carId' },
      })
      .populate('carId');

    const report = payments.map((payment) => ({
      plateNumber: payment.carId.plateNumber,
      driverName: payment.carId.driverName,
      entryTime: payment.parkingRecordId.entryTime,
      exitTime: payment.parkingRecordId.exitTime,
      duration: payment.duration,
      amountPaid: payment.amountPaid,
      paymentDate: payment.paymentDate,
    }));

    const totalAmount = payments.reduce((sum, p) => sum + p.amountPaid, 0);

    res.status(200).json({
      success: true,
      count: report.length,
      totalAmount,
      data: report,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get bill for a parking record
// @route   GET /api/payments/bill/:parkingRecordId
// @access  Private
exports.getBill = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      parkingRecordId: req.params.parkingRecordId,
    })
      .populate({
        path: 'parkingRecordId',
        populate: { path: 'carId' },
      })
      .populate('carId');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found. Payment may not have been created yet.',
      });
    }

    const bill = {
      plateNumber: payment.carId.plateNumber,
      driverName: payment.carId.driverName,
      phoneNumber: payment.carId.phoneNumber,
      entryTime: payment.parkingRecordId.entryTime,
      exitTime: payment.parkingRecordId.exitTime,
      duration: payment.duration,
      durationInHours: (payment.duration / 60).toFixed(2),
      ratePerHour: payment.ratePerHour,
      amountPaid: payment.amountPaid,
      paymentDate: payment.paymentDate,
      paymentStatus: payment.paymentStatus,
    };

    res.status(200).json({
      success: true,
      data: bill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
