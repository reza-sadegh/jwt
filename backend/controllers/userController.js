
const bcrypt = require("bcryptjs");
const { User, Role } = require("../models");

// Get all users
async function listUsers(req, res, next) {
    try {
        const users = await User.findAll({
            attributes: [
                "id",
                "username",
                "email",
                "is_active",
                "createdAt",
                "updatedAt"
            ],
            include: [{
                model: Role,
                as: "roles",
                attributes: ["id", "name"],
                through: { attributes: [] }
            }],
            order: [["id", "ASC"]]
        });

        return res.json({ users });
    } catch (error) {
        return next(error);
    }
}


// Create a user and assign one or more existing roles
async function createUser(req, res, next) {
    try {
        const { username, email, password, roleIds } = req.body;

        if (typeof username !== "string" || username.trim().length < 3 || username.trim().length > 50) {
            return res.status(400).json({ message: "Username must be between 3 and 50 characters." });
        }

        if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({ message: "A valid email address is required." });
        }

        if (typeof password !== "string" || password.length < 12 || password.length > 200) {
            return res.status(400).json({ message: "Password must be between 12 and 200 characters." });
        }

        if (!Array.isArray(roleIds) || roleIds.length === 0) {
            return res.status(400).json({ message: "Select at least one role." });
        }

        const normalizedRoleIds = roleIds.map(Number);
        if (
            normalizedRoleIds.some(id => !Number.isSafeInteger(id) || id <= 0) ||
            new Set(normalizedRoleIds).size !== normalizedRoleIds.length
        ) {
            return res.status(400).json({ message: "roleIds must contain unique positive integer IDs." });
        }

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const roles = await Role.findAll({ where: { id: normalizedRoleIds } });

        if (roles.length !== normalizedRoleIds.length) {
            return res.status(400).json({ message: "One or more selected roles do not exist." });
        }

        const user = await User.sequelize.transaction(async transaction => {
            const createdUser = await User.create({
                username: normalizedUsername,
                email: normalizedEmail,
                password: await bcrypt.hash(password, 12),
                is_active: true
            }, { transaction });

            await createdUser.addRoles(roles, { transaction });
            return createdUser;
        });

        const result = await User.findByPk(user.id, {
            attributes: ["id", "username", "email", "is_active", "createdAt"],
            include: [{
                model: Role,
                as: "roles",
                attributes: ["id", "name"],
                through: { attributes: [] }
            }]
        });

        return res.status(201).json({
            message: "User created successfully.",
            user: result
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ message: "Username or email is already in use." });
        }
        return next(error);
    }
}
// Update user roles
async function setUserRoles(req, res, next) {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const ids = req.body.roleIds;

        if (
            !Array.isArray(ids) ||
            ids.some(id =>
                !Number.isInteger(Number(id)) || Number(id) <= 0
            )
        ) {
            return res.status(400).json({
                message: "roleIds must be an array of positive integer IDs."
            });
        }

        const roles = await Role.findAll({
            where: { id: ids.map(Number) }
        });

        if (roles.length !== new Set(ids.map(Number)).size) {
            return res.status(400).json({
                message: "One or more roles do not exist."
            });
        }

        await user.setRoles(roles);

        return res.json({
            message: "User roles updated."
        });
    } catch (error) {
        return next(error);
    }
}

// Activate or deactivate a user
async function setUserActive(req, res, next) {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        if (typeof req.body.is_active !== "boolean") {
            return res.status(400).json({
                message: "is_active must be a boolean."
            });
        }

        user.is_active = req.body.is_active;

        await user.save();

        return res.json({
            message: "User status updated."
        });
    } catch (error) {
        return next(error);
    }
}

// Delete a specific user
async function deleteUser(req, res, next) {
    try {
        const userId = Number(req.params.id);

        if (
            !/^[1-9]\d*$/.test(req.params.id) ||
            !Number.isSafeInteger(userId)
        ) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        // Prevent deleting the currently authenticated user
        if (userId === req.auth.userId) {
            return res.status(400).json({
                message: "You cannot delete your own account."
            });
        }

        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        await user.destroy();

        return res.json({
            message: "User deleted successfully."
        });
    } catch (error) {
        return next(error);
    }
}

// Update a specific user's password
async function updateUserPassword(req, res, next) {
    try {
        const userId = Number(req.params.id);

        if (
            !/^[1-9]\d*$/.test(req.params.id) ||
            !Number.isSafeInteger(userId)
        ) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        const { password } = req.body;

        if (
            typeof password !== "string" ||
            password.length < 12 ||
            password.length > 200
        ) {
            return res.status(400).json({
                message: "Password must be between 12 and 200 characters."
            });
        }

        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        user.password = await bcrypt.hash(password, 12);

        await user.save();

        return res.json({
            message: "User password updated successfully."
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    listUsers,
    createUser,
    setUserRoles,
    setUserActive,
    deleteUser,
    updateUserPassword
};
