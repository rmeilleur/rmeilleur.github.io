
const passport = require('passport');
const User = require('../models/user');

// Register a new user.
const register = async (req, res) => {
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res.status(400).json({
            message: 'All fields required'
        });
    }

    try {
        const email = req.body.email.toLowerCase().trim();
        const existingUser = await User.findOne({ email }).exec();

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered'
            });
        }

        const user = new User({
            name: req.body.name,
            email: email
        });

        user.setPassword(req.body.password);
        await user.save();

        return res.status(201).json({
            token: user.generateJWT()
        });
    } catch (err) {
        console.error('Registration error:', err.message);

        if (err.code === 11000) {
            return res.status(409).json({
                message: 'Email is already registered'
            });
        }

        return res.status(500).json({
            message: 'Unable to register user'
        });
    }
};

// Log in an existing user using Passport.
const login = (req, res, next) => {
    if (!req.body.email || !req.body.password) {
        return res.status(400).json({
            message: 'All fields required'
        });
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).json(
                info || { message: 'Unable to log in' }
            );
        }

        return res.status(200).json({
            token: user.generateJWT()
        });
    })(req, res, next);
};

module.exports = {
    register,
    login
};
