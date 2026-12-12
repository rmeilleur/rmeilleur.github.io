const Trip = require('../models/travlr');

const allowedFields = [
    'code',
    'name',
    'length',
    'start',
    'resort',
    'perPerson',
    'image',
    'description'
];

const requiredFields = allowedFields;

const handleError = (res, err) => {
    console.error('Trip API error:', err.message);

    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({
            message: 'Invalid trip data',
            error: err.message
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            message: 'A trip with that identifier already exists'
        });
    }

    return res.status(500).json({
        message: 'An unexpected server error occurred'
    });
};

const validateTrip = (data, requireAll = false) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'A valid trip object is required';
    }

    const unknownFields = Object.keys(data).filter(
        field => !allowedFields.includes(field) &&
                 !['_id', '__v'].includes(field)
    );

    if (unknownFields.length > 0) {
        return `Unexpected fields: ${unknownFields.join(', ')}`;
    }

    if (requireAll) {
        const missingFields = requiredFields.filter(
            field => data[field] === undefined ||
                     data[field] === null ||
                     data[field] === ''
        );

        if (missingFields.length > 0) {
            return `Missing required fields: ${missingFields.join(', ')}`;
        }
    }

    for (const field of allowedFields) {
        if (data[field] === undefined) {
            continue;
        }

        if (field === 'length' || field === 'perPerson') {
            if (typeof data[field] !== 'number' ||
                !Number.isFinite(data[field])) {
                return `Invalid numeric value for ${field}`;
            }

            if (field === 'length' && data[field] < 1) {
                return 'Trip length must be at least 1';
            }

            if (field === 'perPerson' && data[field] < 0) {
                return 'Price cannot be negative';
            }

            continue;
        }

        if (field === 'start') {
            if (isNaN(Date.parse(data[field]))) {
                return 'Invalid start date';
            }
            continue;
        }

        if (typeof data[field] !== 'string') {
            return `Invalid value for ${field}`;
        }

        if (field !== 'image' && data[field].trim() === '') {
            return `${field} cannot be empty`;
        }
    }

    return null;
};

// GET: /api/trips
// Supports pagination, search, and sorting
const tripsList = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const skip = (page - 1) * limit;

        const search = req.query.search;
        const sortBy = req.query.sortBy || 'name';
        const sortOrder = req.query.order === 'desc' ? -1 : 1;

        const allowedSortFields = ['name', 'perPerson', 'length'];
        const sortField = allowedSortFields.includes(sortBy)
            ? sortBy
            : 'name';

        const filter = {};

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.$or = [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { resort: { $regex: escapedSearch, $options: 'i' } },
                { code: { $regex: escapedSearch, $options: 'i' } }
            ];
        }

        const [trips, totalTrips] = await Promise.all([
            Trip.find(filter)
                .sort({ [sortField]: sortOrder })
                .skip(skip)
                .limit(limit)
                .exec(),

            Trip.countDocuments(filter)
        ]);

        return res.status(200).json({
            trips,
            currentPage: page,
            totalPages: Math.ceil(totalTrips / limit),
            totalTrips,
            pageSize: limit
        });

    } catch (err) {
        return handleError(res, err);
    }
};

// GET: /api/trips/:tripCode
const tripsFindByCode = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            code: req.params.tripCode
        }).exec();

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found'
            });
        }

        return res.status(200).json(trip);
    } catch (err) {
        return handleError(res, err);
    }
};

// POST: /api/trips
const tripsAdd = async (req, res) => {
    const validationError = validateTrip(req.body, true);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    try {
        const tripData = {};

        allowedFields.forEach(field => {
            tripData[field] = req.body[field];
        });

        const trip = await Trip.create(tripData);
        return res.status(201).json(trip);
    } catch (err) {
        return handleError(res, err);
    }
};

// PUT: /api/trips/:tripCode
const tripsUpdate = async (req, res) => {
    const validationError = validateTrip(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    if (req.body.code !== undefined &&
        req.body.code !== req.params.tripCode) {
        return res.status(400).json({
            message: 'A trip code cannot be changed'
        });
    }

    try {
        const updateData = {};

        allowedFields
            .filter(field => field !== 'code')
            .forEach(field => {
                if (req.body[field] !== undefined) {
                    updateData[field] = req.body[field];
                }
            });

        const trip = await Trip.findOneAndUpdate(
            { code: req.params.tripCode },
            updateData,
            { new: true, runValidators: true }
        ).exec();

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found'
            });
        }

        return res.status(200).json(trip);
    } catch (err) {
        return handleError(res, err);
    }
};

// DELETE: /api/trips/:tripCode
const tripsDelete = async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({
            code: req.params.tripCode
        }).exec();

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found'
            });
        }

        return res.status(200).json({
            message: 'Trip deleted successfully'
        });
    } catch (err) {
        return handleError(res, err);
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAdd,
    tripsUpdate,
    tripsDelete
};
