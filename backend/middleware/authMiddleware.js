const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ message: "Authentication token required." });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: process.env.JWT_ISSUER,
            audience: process.env.JWT_AUDIENCE
        });
        if (!/^\d+$/.test(String(payload.sub || ""))) {
            return res.status(401).json({ message: "Invalid token subject." });
        }
        req.auth = { userId: Number(payload.sub) };
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token." });
    }
}

module.exports = { authenticateToken };