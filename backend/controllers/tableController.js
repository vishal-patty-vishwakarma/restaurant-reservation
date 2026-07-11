const Table = require('../models/Table');
const Reservation = require('../models/Reservation');

exports.getAllTables = async (req, res, next) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    next(error);
  }
};

exports.createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity } = req.body;
    const table = await Table.create({ tableNumber, capacity });
    res.status(201).json(table);
  } catch (error) {
    next(error);
  }
};

exports.deleteTable = async (req, res, next) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }
    res.json({ message: 'Table deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAvailableTables = async (req, res, next) => {
  try {
    const { date, timeSlot, guests } = req.query;

    if (!date || !timeSlot) {
      return res.status(400).json({ message: 'Date and timeSlot are required' });
    }

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date' });
    }

    const capacityFilter = guests ? { capacity: { $gte: parseInt(guests) } } : {};
    const allTables = await Table.find(capacityFilter).sort({ tableNumber: 1 });

    const bookedTableIds = await Reservation.find({
      date: parsedDate,
      timeSlot,
      status: 'confirmed',
      table: { $in: allTables.map((t) => t._id) },
    }).distinct('table');

    const available = allTables.filter(
      (t) => !bookedTableIds.some((id) => id.equals(t._id))
    );

    res.json(available);
  } catch (error) {
    next(error);
  }
};
