const ParkingSlot = require('../models/ParkingSlot');

// @desc    Create a new parking slot
// @route   POST /api/parking-slots
// @access  Private
exports.createParkingSlot = async (req, res) => {
  try {
    const { slotNumber, slotStatus } = req.body;

    if (!slotNumber) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide slot number' });
    }

    const slot = await ParkingSlot.create({
      slotNumber,
      slotStatus: slotStatus || 'available',
    });

    res.status(201).json({
      success: true,
      data: slot,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: 'Slot number already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all parking slots
// @route   GET /api/parking-slots
// @access  Private
exports.getAllParkingSlots = async (req, res) => {
  try {
    const slots = await ParkingSlot.find();

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single parking slot
// @route   GET /api/parking-slots/:id
// @access  Private
exports.getParkingSlot = async (req, res) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);

    if (!slot) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking slot not found' });
    }

    res.status(200).json({
      success: true,
      data: slot,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update parking slot
// @route   PUT /api/parking-slots/:id
// @access  Private
exports.updateParkingSlot = async (req, res) => {
  try {
    let slot = await ParkingSlot.findById(req.params.id);

    if (!slot) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking slot not found' });
    }

    slot = await ParkingSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: slot,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete parking slot
// @route   DELETE /api/parking-slots/:id
// @access  Private
exports.deleteParkingSlot = async (req, res) => {
  try {
    const slot = await ParkingSlot.findByIdAndDelete(req.params.id);

    if (!slot) {
      return res
        .status(404)
        .json({ success: false, message: 'Parking slot not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Parking slot deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
