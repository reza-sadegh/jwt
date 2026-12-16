
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Role, Permission } = require("../models");

function issueToken(user) {
    return jwt.sign({}, process.env.JWT_SECRET, {
        subject: String(user.id),
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE,
        expiresIn: process.env.JWT_EXPIRES_IN || "1h"
    });
}

// Register
async function register(req, res, next) {
    try {
        const { username, email, password } = req.body;

        if (typeof password !== "string" || password.length < 12 || password.length > 200) {
            return res.status(400).json({
                message: "Password must be between 12 and 200 characters."
            });
        }

        const user = await User.create({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: await bcrypt.hash(password, 12),
            is_active: true
        });

        const defaultRole = await Role.findOne({
            where: { name: "viewer" }
        });

        if (defaultRole) {
            await user.addRole(defaultRole);
        }

        return res.status(201).json({
            message: "Registration successful.",
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        return next(error);
    }
}

// Login
async function login(req, res, next) {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({
            where: { username: String(username).trim() }
        });

        if (
            !user ||
            !user.is_active ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        return res.json({
            message: "Login successful.",
            token: issueToken(user),
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        return next(error);
    }
}

// Get current user information
async function me(req, res, next) {
    try {
        const user = await User.findByPk(req.auth.userId, {
            attributes: [
                "id",
                "username",
                "email",
                "is_active",
                "createdAt"
            ],
            include: [{
                model: Role,
                as: "roles",
                attributes: ["id", "name"],
                through: { attributes: [] },
                include: [{
                    model: Permission,
                    as: "permissions",
                    attributes: ["id", "name"],
                    through: { attributes: [] }
                }]
            }]
        });

        if (!user || !user.is_active) {
            return res.status(404).json({
                message: "User not found or inactive."
            });
        }

        return res.json({ user });

    } catch (error) {
        return next(error);
    }
}

// Change current user's own password
async function changeMyPassword(req, res, next) {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findByPk(req.auth.userId);

        if (!user || !user.is_active) {
            return res.status(404).json({
                message: "User not found or inactive."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Current password is incorrect."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from current password."
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        await user.save();

        return res.json({
            message: "Password changed successfully."
        });

    } catch (error) {
        return next(error);
    }
}

module.exports = {
    register,
    login,
    me,
    changeMyPassword
};
