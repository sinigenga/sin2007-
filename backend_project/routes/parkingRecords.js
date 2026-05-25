const express = require('express');
const {
  createParkingRecord,
  getAllParkingRecords,
  getParkingRecord,
  updateParkingRecord,
  deleteParkingRecord,
  getActiveParkingRecords,
} = require('../controllers/parkingRecordController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Protect all routes

router.post('/', createParkingRecord);
router.get('/', getAllParkingRecords);
router.get('/active/list', getActiveParkingRecords);
router.get('/:id', getParkingRecord);
router.put('/:id', updateParkingRecord);
router.delete('/:id', deleteParkingRecord);

module.exports = router;
