const express = require('express');
const {
  createCar,
  getAllCars,
  getCar,
  updateCar,
  deleteCar,
  getCarByPlate,
} = require('../controllers/carController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Protect all routes

router.post('/', createCar);
router.get('/', getAllCars);
router.get('/:id', getCar);
router.get('/plate/:plateNumber', getCarByPlate);
router.put('/:id', updateCar);
router.delete('/:id', deleteCar);

module.exports = router;
