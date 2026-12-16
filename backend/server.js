require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const sequelize = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const roleRoutes = require("./routes/roleRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const personRoutes = require("./routes/personRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

function validateEnvironment() {
    const secret = process.env.JWT_SECRET || "";
    if (secret.length < 32 || secret.startsWith("CHANGE_ME")) {
        throw new Error("Set JWT_SECRET in .env to a random secret of at least 32 characters.");
    }
    if (!process.env.JWT_ISSUER || !process.env.JWT_AUDIENCE) {
        throw new Error("JWT_ISSUER and JWT_AUDIENCE are required.");
    }
}

async function start() {
    validateEnvironment();

    const app = express();
    app.disable("x-powered-by");
    app.use(helmet());
    app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
    app.use(express.json({ limit: "20kb" }));
    app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: "draft-7", legacyHeaders: false }));

    app.get("/health", (req, res) => res.json({ status: "ok" }));
    app.use("/auth", authRoutes);
    app.use("/users", userRoutes);
    app.use("/roles", roleRoutes);
    app.use("/permissions", permissionRoutes);
    app.use("/persons", personRoutes);
    app.use(notFound);
    app.use(errorHandler);

    await sequelize.authenticate();
    console.log("MySQL connection established.");
    const port = Number(process.env.PORT || 3000);
    app.listen(port, () => console.log(`API server listening on port ${port}.`));
}

start().catch(error => {
    console.error("Application startup failed:", error.message);
    process.exit(1);
});