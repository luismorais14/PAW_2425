/**
 * Controlador de restaurantes
 * Este módulo contém rotas para gerenciar refeições em um restaurante específico.
 */
const express = require("express");
const router = express.Router({ mergeParams: true });
const menuController = require("../Controllers/menuController")
const upload = require("../Middleware/upload");
const parseIngredients = require("../Middleware/parseIngredients")
const imageHandler = require("../Middleware/imageHandler");
const authController = require("../Controllers/authController");

/**
 * Página de criação de uma refeição. 
 * Somente acessível para administradores autenticados.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.get("/meal/create", authController.verifyToken, authController.verifyAdmin, (req, res) => {
    res.render("Restaurant/createOrUpdateMeal", {data: {}, id : 
        req.params.id})
})

/**
 * Exibe uma refeição específica com base no seu ID.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.get("/meal/:idMeal", menuController.showMeal)

/**
 * Middleware para verificar se o usuário está autenticado e se é um administrador.
 * Apenas rotas seguintes a esse middleware podem ser acessadas por administradores autenticados.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use(authController.verifyToken, authController.verifyAdmin)

/**
 * Exibe a lista de refeições disponíveis em um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res
 * @returns {void}
 */
router.get("/", menuController.getMealsInRestaurant)

/**
 * Post do create
 * Recebe a informação da refeição e guarda-a.
 * 

 * @param {Object} req
 * @param {Object} res 
 * @returns {void}
 * */
router.post("/meal", upload.array("images[]"), imageHandler, parseIngredients, menuController.addMeal)

/**
 * Update de uma refeição.
 * Somente administradores podem editar as refeições.
 * @param {Object} req
 * @param {Object} res
 * @returns {void}
 */
router.get("/meal/:idMeal/edit", (req, res) => {

    menuController.getById(req.params.idMeal).then(meal => {
        res.render("Restaurant/createOrUpdateMeal", {data: meal, id : req.params.id});
    })   
})

/**
 * Post do update
 * Recebe a informação da refeição e atualiza-a.
 * 
 * @param {Object} req - 
 * @param {Object} res - 
 * @returns {void}
 
 */
router.post("/meal/:idMeal", upload.array("images[]"), imageHandler, parseIngredients, menuController.updateMeal)

/**
 * Remove uma refeição específica com base no seu ID.
 * 
 * @param {Object} req 
 * @param {Object} res
 * @returns {void}
 */
router.delete("/meal/:idMeal", menuController.deleteMeal)

module.exports = router