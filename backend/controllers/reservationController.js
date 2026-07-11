const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

exports.createReservation = async (req, res, next) => {
  try {
    const { date, timeSlot, guests } = req.body;

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsedDate < today) {
      return res.status(400).json({ message: 'Cannot book a past date' });
    }

    if (!guests || guests < 1) {
      return res.status(400).json({ message: 'At least 1 guest required' });
    }

    const availableTables = await Table.find({ capacity: { $gte: guests } });

    if (availableTables.length === 0) {
      return res.status(400).json({ message: 'No tables available for this party size' });
    }

    const bookedTableIds = await Reservation.find({
      date: parsedDate,
      timeSlot,
      status: 'confirmed',
      table: { $in: availableTables.map((t) => t._id) },
    }).distinct('table');

    const freeTable = availableTables.find(
      (t) => !bookedTableIds.some((id) => id.equals(t._id))
    );

    if (!freeTable) {
      return res.status(409).json({ message: 'No tables available for this date and time slot' });
    }

    const reservation = await Reservation.create({
      user: req.user._id,
      table: freeTable._id,
      date: parsedDate,
      timeSlot,
      guests,
    });

    const populated = await Reservation.findById(reservation._id)
      .populate('table', 'tableNumber capacity')
      .populate('user', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

exports.getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('table', 'tableNumber capacity')
      .sort({ date: -1, timeSlot: -1 });

    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

exports.cancelMyReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ message: 'Reservation is already cancelled' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({ message: 'Reservation cancelled', reservation });
  } catch (error) {
    next(error);
  }
};

exports.getAllReservations = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.date) {
      const queryDate = new Date(req.query.date);
      if (!isNaN(queryDate.getTime())) {
        filter.date = queryDate;
      }
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const reservations = await Reservation.find(filter)
      .populate('table', 'tableNumber capacity')
      .populate('user', 'name email')
      .sort({ date: -1, timeSlot: -1 });

    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

exports.updateReservation = async (req, res, next) => {
  try {
    const { date, timeSlot, guests, status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (date) reservation.date = new Date(date);
    if (timeSlot) reservation.timeSlot = timeSlot;
    if (guests) reservation.guests = guests;
    if (status) reservation.status = status;

    await reservation.save();

    const populated = await Reservation.findById(reservation._id)
      .populate('table', 'tableNumber capacity')
      .populate('user', 'name email');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

exports.deleteReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }
    res.json({ message: 'Reservation deleted' });
  } catch (error) {
    next(error);
  }
};
