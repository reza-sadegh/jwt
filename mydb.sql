/*
 Navicat Premium Dump SQL

 Source Server         : local
 Source Server Type    : MySQL
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : mydb

 Target Server Type    : MySQL
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 14/12/2026 01:04:56
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for jubs
-- ----------------------------
DROP TABLE IF EXISTS `jubs`;
CREATE TABLE `jubs`  (
  `ld` int NOT NULL AUTO_INCREMENT,
  `jub` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  PRIMARY KEY (`ld`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of jubs
-- ----------------------------
INSERT INTO `jubs` VALUES (1, 'DEV');
INSERT INTO `jubs` VALUES (2, 'NET');
INSERT INTO `jubs` VALUES (3, 'HlpDsk');
INSERT INTO `jubs` VALUES (4, 'SRV');

-- ----------------------------
-- Table structure for permissions
-- ----------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `name`(`name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 13 CHARACTER SET = utf8 COLLATE = utf8_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of permissions
-- ----------------------------
INSERT INTO `permissions` VALUES (1, 'users.read', 'View users', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (2, 'users.create', 'Create users', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (3, 'users.update', 'Update users', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (4, 'users.delete', 'Delete users', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (5, 'roles.read', 'View roles', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (6, 'roles.manage', 'Create, update and delete roles', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (7, 'permissions.read', 'View permissions', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (8, 'permissions.manage', 'Create, update and delete permissions', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (9, 'content.read', 'View content', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (10, 'content.create', 'Create content', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (11, 'content.update', 'Update content', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `permissions` VALUES (12, 'content.delete', 'Delete content', '2026-12-04 12:54:54', '2026-12-04 12:54:54');

-- ----------------------------
-- Table structure for persons
-- ----------------------------
DROP TABLE IF EXISTS `persons`;
CREATE TABLE `persons`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `family` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `jub` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `hire_date` date NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 21 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of persons
-- ----------------------------
INSERT INTO `persons` VALUES (2, 'reza', 'sadegh', 'DEV', '1972-06-26');
INSERT INTO `persons` VALUES (3, 'ala', 'sadegh', 'DEV', '2001-10-08');
INSERT INTO `persons` VALUES (4, 'saman', 'samani', 'NET', '2000-06-27');
INSERT INTO `persons` VALUES (5, 'hasan', 'hashemi', 'HlpDsk', '2012-12-04');
INSERT INTO `persons` VALUES (6, 'hasan', 'samani', 'DEV', '2026-07-07');
INSERT INTO `persons` VALUES (7, 'ala', 'samani', 'SRV', '2011-12-13');
INSERT INTO `persons` VALUES (8, 'hasan', 'hasani', 'NET', '1998-09-02');
INSERT INTO `persons` VALUES (9, 'elham', 'rahgozar', 'NET', '1986-06-30');
INSERT INTO `persons` VALUES (10, 'majid', 'majidi', 'SRV', '1986-07-08');
INSERT INTO `persons` VALUES (11, 'ali', 'davoodi', 'SRV', '1974-05-07');
INSERT INTO `persons` VALUES (12, 'kianoosh', 'tabatabai', 'HlpDsk', '1973-03-06');
INSERT INTO `persons` VALUES (13, 'ali', 'abbasi', 'NET', '2024-01-15');

-- ----------------------------
-- Table structure for role_permissions
-- ----------------------------
DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions`  (
  `role_id` int UNSIGNED NOT NULL,
  `permission_id` int UNSIGNED NOT NULL,
  PRIMARY KEY (`role_id`, `permission_id`) USING BTREE,
  INDEX `fk_role_permissions_permission`(`permission_id` ASC) USING BTREE,
  CONSTRAINT `fk_role_permissions_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_role_permissions_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8 COLLATE = utf8_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_permissions
-- ----------------------------
INSERT INTO `role_permissions` VALUES (1, 1);
INSERT INTO `role_permissions` VALUES (1, 2);
INSERT INTO `role_permissions` VALUES (1, 3);
INSERT INTO `role_permissions` VALUES (1, 4);
INSERT INTO `role_permissions` VALUES (1, 5);
INSERT INTO `role_permissions` VALUES (1, 6);
INSERT INTO `role_permissions` VALUES (1, 7);
INSERT INTO `role_permissions` VALUES (1, 8);
INSERT INTO `role_permissions` VALUES (1, 9);
INSERT INTO `role_permissions` VALUES (1, 10);
INSERT INTO `role_permissions` VALUES (1, 11);
INSERT INTO `role_permissions` VALUES (1, 12);
INSERT INTO `role_permissions` VALUES (2, 1);
INSERT INTO `role_permissions` VALUES (2, 2);
INSERT INTO `role_permissions` VALUES (2, 3);
INSERT INTO `role_permissions` VALUES (2, 5);
INSERT INTO `role_permissions` VALUES (2, 9);
INSERT INTO `role_permissions` VALUES (2, 10);
INSERT INTO `role_permissions` VALUES (2, 11);
INSERT INTO `role_permissions` VALUES (2, 12);
INSERT INTO `role_permissions` VALUES (3, 9);
INSERT INTO `role_permissions` VALUES (3, 10);
INSERT INTO `role_permissions` VALUES (3, 11);
INSERT INTO `role_permissions` VALUES (4, 9);

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `name`(`name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8 COLLATE = utf8_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of roles
-- ----------------------------
INSERT INTO `roles` VALUES (1, 'admin', 'Full system administrator', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `roles` VALUES (2, 'manager', 'Department manager', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `roles` VALUES (3, 'editor', 'Content editor', '2026-12-04 12:54:54', '2026-12-04 12:54:54');
INSERT INTO `roles` VALUES (4, 'viewer', 'Read-only user', '2026-12-04 12:54:54', '2026-12-04 12:54:54');

-- ----------------------------
-- Table structure for user_roles
-- ----------------------------
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles`  (
  `user_id` int UNSIGNED NOT NULL,
  `role_id` int UNSIGNED NOT NULL,
  PRIMARY KEY (`user_id`, `role_id`) USING BTREE,
  INDEX `fk_user_roles_role`(`role_id` ASC) USING BTREE,
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8 COLLATE = utf8_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_roles
-- ----------------------------
INSERT INTO `user_roles` VALUES (1, 1);
INSERT INTO `user_roles` VALUES (7, 4);
INSERT INTO `user_roles` VALUES (8, 2);
INSERT INTO `user_roles` VALUES (8, 3);

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `email`(`email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8 COLLATE = utf8_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'reza', 'reza@reza.reza', '$2a$12$2dbf5wnvjyBoNQ1KLxjdd.BsalomSg4ObDeAK5oeRTL5oksTFcNka', 1, '2026-12-04 10:10:09', '2026-12-04 10:10:09');
INSERT INTO `users` VALUES (7, 'Saman', 'saman@example.com', '$2a$12$HnbWHPm3eywc/5fZsj/VWOGoc9.9t2s6diugFjHq1V1Bo8Xx0anVq', 1, '2026-12-09 18:05:52', '2026-12-09 18:05:52');
INSERT INTO `users` VALUES (8, 'Ala', 'ala@ala.ala', '$2a$12$7dYZnW/AiFlqX0568m.XhelAHc3lkGa6iihdamfUXapoNJ4DTk9kq', 1, '2026-12-10 12:38:38', '2026-12-10 12:38:38');

SET FOREIGN_KEY_CHECKS = 1;
