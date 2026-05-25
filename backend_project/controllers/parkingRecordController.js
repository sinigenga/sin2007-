const ParkingRecord = require('../models/ParkingRecord');
const ParkingSlot = require('../models/ParkingSlot');

// @desc    Create a new parking record (car entry)
// @route   POST /api/parking-records
// @access  Private
exports.createParkingRecord = async (req, res) => {
  try {
    const { carId, parkingSlotId, entryTime } = req.body;

    if (!carId || !parkingSlotId || !entryTime) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide all required fields' });
    }

    // Update slot status to occupied
    await ParkingSlot.findByIdAndUpdate(parkingSlotId, {
      slotStatus: 'occupied',
    });

    const record = await ParkingRecord.create({
      carId,
      parkingSlotId,
      entryTime,
    });

    const populatedRecord = await record.populate(['carId', 'parkingSlotId']);

    res.status(201).json({
      success: true,
      data: populatedRecord,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all parking records
// @route   GET /api/parking-records
// @access  Private
exports.getAllParkingRecords = async (req, res) => {
  try {
    const records = await ParkingRecord.find().populate(['carId', 'parkingSlotId']);

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single parking record
// @route   GET /api/parking-records/:id
// @access  Private
exports.getParkingRecord = async (req, res) => {
  try {
    const record = await ParkingRecord.findById(req.params.id).populate([
      'carId',
      'parkingSlotId',
    ]);

    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking record not found' });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.updateParkingRecord = async (req, res) => {
  try {
    let record = await ParkingRecord.findById(req.params.id);

    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking record not found' });
    }

    const { exitTime } = req.body;

    if (exitTime) {
      const duration = Math.ceil(
        (new Date(exitTime) - new Date(record.entryTime)) / (1000 * 60)
      ); // duration in minutes

      record.exitTime = exitTime;
      record.duration = duration;
      record.isActive = false;

      // Update slot status back to available
      await ParkingSlot.findByIdAndUpdate(record.parkingSlotId, {
        slotStatus: 'available',
      });
    }

    record = await record.save();
    const populatedRecord = await record.populate(['carId', 'parkingSlotId']);

    res.status(200).json({
      success: true,
      data: populatedRecord,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete parking record
// @route   DELETE /api/parking-records/:id
// @access  Private
exports.deleteParkingRecord = async (req, res) => {
  try {
    const record = await ParkingRecord.findByIdAndDelete(req.params.id);

    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking record not found' });
    }

    // Update slot status back to available
    await ParkingSlot.findByIdAndUpdate(record.parkingSlotId, {
      slotStatus: 'available',
    });

    res.status(200).json({
      success: true,
      message: 'Parking record deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get active parking records
// @route   GET /api/parking-records/active
// @access  Private
exports.getActiveParkingRecords = async (req, res) => {
  try {
    const records = await ParkingRecord.find({ isActive: true }).populate([
      'carId',
      'parkingSlotId',
    ]);

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
