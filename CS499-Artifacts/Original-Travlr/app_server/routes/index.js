var express = require('express');
var router = express.Router();
var controller = require('../controllers/main');
var travlrController = require('../controllers/travlr');

/* GET home page. */
router.get('/', controller.index);

/* GET travel page. */
router.get('/travel', travlrController.travel);

module.exports = router;