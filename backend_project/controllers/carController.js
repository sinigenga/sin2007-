const Car = require('../models/Car');

// @desc    Create a new car
// @route   POST /api/cars
// @access  Private
exports.createCar = async (req, res) => {
  try {
    const { plateNumber, driverName, phoneNumber } = req.body;

    if (!plateNumber || !driverName || !phoneNumber) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide all required fields' });
    }

    const car = await Car.create({
      plateNumber,
      driverName,
      phoneNumber,
    });

    res.status(201).json({
      success: true,
      data: car,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: 'Plate number already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all cars
// @route   GET /api/cars
// @access  Private
exports.getAllCars = async (req, res) => {
  try {
    const cars = await Car.find();

    res.status(200).json({
      success: true,
      count: cars.length,
      data: cars,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single car
// @route   GET /api/cars/:id
// @access  Private
exports.getCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    res.status(200).json({
      success: true,
      data: car,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update car
// @route   PUT /api/cars/:id
// @access  Private
exports.updateCar = async (req, res) => {
  try {
    let car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: car,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete car
// @route   DELETE /api/cars/:id
// @access  Private
exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Car deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get car by plate number
// @route   GET /api/cars/plate/:plateNumber
// @access  Private
exports.getCarByPlate = async (req, res) => {
  try {
    const car = await Car.findOne({ plateNumber: req.params.plateNumber });

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    res.status(200).json({
      success: true,
      data: car,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
