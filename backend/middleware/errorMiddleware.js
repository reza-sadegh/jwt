function notFound(req, res) {
    return res.status(404).json({ message: "Route not found." });
}

function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);
    if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ message: "A record with the same unique value already exists." });
    }
    if (error.name === "SequelizeValidationError" || error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(400).json({ message: "Invalid data or related record." });
    }
    console.error(error);
    return res.status(500).json({ message: "Internal server error." });
}

module.exports = { notFound, errorHandler };