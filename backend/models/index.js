const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const User = require("./User");
const Role = require("./Role");
const Permission = require("./Permission");
const Person = require("./Person");
const Jub = require("./Jub");

const UserRole = sequelize.define("UserRole", {
    user_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE"
    },
    role_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        references: { model: "roles", key: "id" },
        onDelete: "CASCADE"
    }
}, { tableName: "user_roles", timestamps: false });

const RolePermission = sequelize.define("RolePermission", {
    role_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        references: { model: "roles", key: "id" },
        onDelete: "CASCADE"
    },
    permission_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        references: { model: "permissions", key: "id" },
        onDelete: "CASCADE"
    }
}, { tableName: "role_permissions", timestamps: false });

User.belongsToMany(Role, { through: UserRole, as: "roles", foreignKey: "user_id", otherKey: "role_id" });
Role.belongsToMany(User, { through: UserRole, as: "users", foreignKey: "role_id", otherKey: "user_id" });
Role.belongsToMany(Permission, { through: RolePermission, as: "permissions", foreignKey: "role_id", otherKey: "permission_id" });
Permission.belongsToMany(Role, { through: RolePermission, as: "roles", foreignKey: "permission_id", otherKey: "role_id" });

module.exports = { User, Role, Permission, UserRole, RolePermission, Person, Jub };