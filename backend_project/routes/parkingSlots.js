const express = require('express');
const {
  createParkingSlot,
  getAllParkingSlots,
  getParkingSlot,
  updateParkingSlot,
  deleteParkingSlot,
} = require('../controllers/parkingSlotController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Protect all routes

router.post('/', createParkingSlot);
router.get('/', getAllParkingSlots);
router.get('/:id', getParkingSlot);
router.put('/:id', updateParkingSlot);
router.delete('/:id', deleteParkingSlot);

module.exports = router;
