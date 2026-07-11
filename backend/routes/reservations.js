const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  getAllReservations,
  updateReservation,
  deleteReservation,
} = require('../controllers/reservationController');

router.use(authenticate);

router.get('/mine', getMyReservations);
router.post('/', createReservation);
router.patch('/:id/cancel', cancelMyReservation);

router.get('/', authorize('admin'), getAllReservations);
router.patch('/:id', authorize('admin'), updateReservation);
router.delete('/:id', authorize('admin'), deleteReservation);

module.exports = router;
