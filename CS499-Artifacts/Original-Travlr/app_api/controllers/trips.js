const mongoose = require('mongoose');
const Trip = require('../models/travlr');

// GET: /api/trips - Get all trips
const tripsList = async (req, res) => {
    try {
        const trips = await Trip.find({}).exec();
        return res.status(200).json(trips);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

 // GET: /api/trips/:tripCode - Get one trip by code
const tripsFindByCode = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            code: req.params.tripCode
        }).exec();

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        return res.status(200).json(trip);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST: /api/trips - Add a trip
const tripsAdd = async (req, res) => {
    try {
        const trip = await Trip.create(req.body);
        return res.status(201).json(trip);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

// PUT: /api/trips/:tripCode - Update a trip
const tripsUpdate = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { code: req.params.tripCode },
            req.body,
            { new: true, runValidators: true }
        ).exec();

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        return res.status(200).json(trip);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

// DELETE: /api/trips/:tripCode - Delete a trip
const tripsDelete = async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({
            code: req.params.tripCode
        }).exec();

        if (!trip) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        return res.status(200).json({ message: 'Trip deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAdd,
    tripsUpdate,
    tripsDelete
};