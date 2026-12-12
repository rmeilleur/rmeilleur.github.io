const express = require('express');
const router = express.Router();

const travlrController = require('../controllers/travlr');

router.get('/', travlrController.travel);

module.exports = router;