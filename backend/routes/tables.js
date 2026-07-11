const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getAllTables,
  createTable,
  deleteTable,
  getAvailableTables,
} = require('../controllers/tableController');

router.use(authenticate);

router.get('/available', getAvailableTables);
router.get('/', authorize('admin'), getAllTables);
router.post('/', authorize('admin'), createTable);
router.delete('/:id', authorize('admin'), deleteTable);

module.exports = router;
