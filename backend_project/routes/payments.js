const express = require('express');
const {
  createPayment,
  getAllPayments,
  getPayment,
  updatePayment,
  deletePayment,
  getDailyReport,
  getBill,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Protect all routes

router.post('/', createPayment);
router.get('/', getAllPayments);
router.get('/report/daily', getDailyReport);
router.get('/bill/:parkingRecordId', getBill);
router.get('/:id', getPayment);
router.put('/:id', updatePayment);
router.delete('/:id', deletePayment);

module.exports = router;
