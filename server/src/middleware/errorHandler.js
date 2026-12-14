function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    console.error('Unhandled error:', err);

    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'This record already exists' });
    }

    const status = err.status || 500;
    res.status(status).json({
        message: status === 500 ? 'Something went wrong, please try again' : err.message,
    });
}

function notFound(req, res) {
    res.status(404).json({ message: 'Route not found' });
}

module.exports = { errorHandler, notFound };