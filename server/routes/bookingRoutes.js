const express = require('express');
const router = express.Router();
const {
    getServices, getCities, getVillages, getBookedSlots,
    createBooking, getAllBookings, setBookingAmount, updateBookingStatus
} = require('../controllers/bookingController');
const { protect, authorize, optionalProtect } = require('../middleware/authMiddleware');
const { uploadImage } = require('../config/r2');

// ── Public (no login needed) ──────────────────────────────────────────────
router.get('/services', getServices);
router.get('/cities', getCities);
router.get('/villages', getVillages);
router.get('/booked-slots', getBookedSlots);

// ── Guest or Registered ───────────────────────────────────────────────────
router.post('/', optionalProtect, uploadImage.single('image'), createBooking);

// ── Admin only ────────────────────────────────────────────────────────────
router.get('/all', protect, authorize('Admin'), getAllBookings);
router.patch('/:booking_id/amount', protect, authorize('Admin'), setBookingAmount);
router.patch('/:booking_id/status', protect, authorize('Admin'), updateBookingStatus);

module.exports = router;
