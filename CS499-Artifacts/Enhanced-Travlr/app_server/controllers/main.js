const main = (req, res, next) => {
    res.render('index', { title: 'Travlr Getaways' });
};

module.exports = {
    index: main
};