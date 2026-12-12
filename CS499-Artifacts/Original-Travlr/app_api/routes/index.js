const express = require('express');
const router = express.Router();

const tripsController = require('../controllers/trips');
const authenticationController = require('../controllers/authentication');
const { expressjwt: jwt } = require('express-jwt');

const requireAuth = jwt({
    secret: process.env.JWT_SECRET,
    algorithms: ['HS256']
});

// Authentication route
router.route('/register').post(authenticationController.register);
router.route('/login').post(authenticationController.login);

// Trip API routes
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(requireAuth, tripsController.tripsAdd);

router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(requireAuth, tripsController.tripsUpdate)
    .delete(requireAuth, tripsController.tripsDelete);

module.exports = router;
