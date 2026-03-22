const express = require('express');
const router = express.Router();
const { testConnection } = require('../controllers/dbTestController');

router.get('/test', testConnection);

module.exports = router;
