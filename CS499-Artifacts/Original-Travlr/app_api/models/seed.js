const mongoose = require('mongoose');
const Trip = require('./travlr');
const fs = require('fs');

const dbURI = 'mongodb://127.0.0.1:27017/travlr';

const seedDB = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(dbURI);

        // Read the trips.json file
        const trips = JSON.parse(
            fs.readFileSync('./data/trips.json', 'utf8')
        );

        // Remove existing trips
        await Trip.deleteMany({});

        // Insert the trips from trips.json
        await Trip.insertMany(trips);

        console.log('Database seeded successfully.');

        // Close the database connection
        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error('Error seeding database:', err);
        process.exit(1);
    }
};

seedDB();
