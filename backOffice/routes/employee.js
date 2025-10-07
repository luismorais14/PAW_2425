/**
 * Neste ficheiro são feitas todas as rotas, responsáveis
 * por criar/editar/listar employees de um restaurante.
 * apenas admins tem acesso a este tipo de rotas.
 */

const express = require('express');
const router = express.Router();
const userController = require("../Controllers/userController");
const authController = require('../Controllers/authController')

/**
 * Get para criar o employee.
 */
router.get("/createEmployee", authController.verifyToken, authController.verifyAdmin, (req, res) => {
    res.render("usersEJS/createUser", {name: res.locals.restaurant.name,id: res.locals.restaurant.id, userId: res.locals.user.id});
});

/**
 * Post para enviar o formulário de criar o employee
 */
router.post("/createEmployee", authController.verifyToken, authController.verifyAdmin, userController.addEmployee);

/**
 * Rota para listar todos os employees.
 */
router.get("/manageEmployee", authController.verifyToken, authController.verifyAdmin, userController.listEmployees);

/**
 * Post para listar todos os employees.
 */
router.post("/delete", authController.verifyToken, authController.verifyAdmin, userController.removeUsers);

/**
 * Rota para editar um employee.
 */
router.get("/editEmployee/:id", authController.verifyToken, authController.verifyAdmin, userController.getById);

/**
 * Post para editar um employee.
 */
router.post("/editEmployee/:id", authController.verifyToken, authController.verifyAdmin, userController.editUser);

module.exports = router;

