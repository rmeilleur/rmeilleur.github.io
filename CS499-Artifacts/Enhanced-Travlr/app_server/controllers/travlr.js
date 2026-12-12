const tripsEndpoint = 'http://localhost:3000/api/trips';

const options = {
    method: 'GET',
    headers: {
        'Accept': 'application/json'
    }
};

const travlr = async (req, res, next) => {
    fetch(tripsEndpoint, options)
        .then(res => res.json())
        .then(json => {
            let message = '';

            if (!(json instanceof Array)) {
                message = 'API did not return an array of trips.';
            } else if (json.length === 0) {
                message = 'There are no trips available.';
            }

            res.render('travel', {
                title: 'Travlr Getaways',
                trips: json,
                message
            });
        })
        .catch(err => res.status(500).send(err.message));
};

module.exports = {
    travel: travlr
};