/**
 * Controlador de restaurantes
 * Este módulo contém rotas para gerenciar restaurantes, incluindo criação, atualização, remoção e visualização de detalhes.
 */
const express = require("express");
const router = express.Router(mergeParams = true);
const authController = require("../Controllers/authController");
const employeeRoutes = require("../routes/employee");
const {loadRestaurantData, loadUserData} = require("../Middleware/restaurantMiddleware")
const orderRoutes = require("../routes/orderRoutes")
const menuRoute = require("./menu")
const jsonCodesReader = require("../scripts/jsonCodesReader");
const restaurantController = require("../Controllers/restaurantController");
const upload = require("../Middleware/upload");
const userLoadRestaurant = require("../Middleware/userLoadRestaurant");
const imageHandler = require("../Middleware/imageHandler")
const menuController = require("../Controllers/menuController");

const codes = jsonCodesReader()

/**
 * Rota para criar um novo restaurante.
 * Somente acessível para administradores autenticados.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.get("/create", authController.verifyToken, authController.verifyAdmin, function (req, res) {
  res.render("Restaurant/createOrUpdateRestaurant", { codes , data: {}});
});

/** 
 * Post para o create
 * Recebe a informação do restaurante e guarda-a.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */

router.post("/create", loadUserData, upload.array("images[]"), imageHandler, restaurantController.createRestaurant);

/**
 * Rota para visualizar um restaurante específico.
 * Carrega os dados do restaurante e do usuário antes de renderizar a página.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use("/:id",  loadRestaurantData, loadUserData, userLoadRestaurant);

router.get("/:id", authController.verifyToken, async (req, res) => {
  const restaurant = await restaurantController.getById(req, res);
  
  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  const meals = await menuController.getMealsArrayByRestaurantId(restaurant.id); 

  res.render("./Restaurant/viewRestaurant", { data: restaurant, codes,name: res.locals.restaurant.name, meals});
});

/** 
 * Rota para visualizar os pedidos de um restaurante específico.
 * Somente acessível para administradores autenticados.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use("/:id", authController.verifyToken,  orderRoutes)

/** 
 * Especifica que as rotas abaixo requerem autenticação e permissão de administrador.
 */
router.use(authController.verifyToken, authController.verifyAdmin)

/**
 * Rota para aceder ao conjunto de rotas de menu.
 * Somente acessível para administradores autenticados.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use("/menu", menuRoute);

const { totalEmployee, totalOrders, totalProfit, listTopEmployee, listTopDishs} = require('../scripts/dashboardService');

/**
 * Rota para atualizar um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.get("/:id/update", async (req, res) => {
  const restaurant = await restaurantController.getById(req, res);

  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  res.render("./Restaurant/createOrUpdateRestaurant", { data: restaurant, codes,name: res.locals.restaurant.name});
});

/**
 * Post do update
 * Recebe a informação do restaurante e atualiza-a.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.post("/:id/update", upload.array("images[]"), imageHandler, restaurantController.updateRestaurant);

/**
 * Rota para remover um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.delete("/:id/delete", restaurantController.removeRestaurant);

/**
 * Rota para visualizar o dashboard de um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.get("/:id/dashboard", async (req, res) => {
  const { count: totalOrder, orders } = await totalOrders(res.locals.restaurant.id);
  const totalEmployees = await totalEmployee(res.locals.restaurant.id);
  const profit = await totalProfit(orders);
  
  const topEmployees = await listTopEmployee(res.locals.restaurant.id);
  const topDish = await listTopDishs(res.locals.restaurant.id);

  res.render("./dashboard/dashboard", {
    name: res.locals.restaurant.name,
    id: res.locals.restaurant.id,
    userId: res.locals.user.id,
    totalEmpl: totalEmployees,
    totalOrders: totalOrder,
    totalProfit: profit,
    topDish,
    topEmployees
  });
});

/**
 * rota para acessar as rotas de funcionários de um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use("/:id", employeeRoutes);

/**
 * Rota para acessar as rotas de menu de um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
router.use("/:id/menu", menuRoute);
module.exports = router;
