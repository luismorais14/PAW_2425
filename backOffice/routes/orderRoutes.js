/**
 * Neste ficheiro encontram se as rotas responsáveis por operações de criação, listagem, edição e remoção de orders.
 */

const express = require("express");
const router = express.Router();
const orderController = require("../Controllers/orderController");
const menuController = require("../Controllers/menuController");
const Restaurant = require("../models/restaurantModel");

router.get("/", function (req, res, next) {
  res.render("orders.EJS/listOrders");
});

/**
 * Renderiza a página principal para listar as orders
 */
router.get("/listOrders", orderController.listOrders);


/**
 * Renderiza a página para criar uma orders
 * enviando também para essa página o restaurante atual,
 * o nome do restaurant, id do restaurante, o id to utilizador
 * e também as meals pertencentes ao restaurante.
 */
router.get("/createOrder", orderController.renderCreateOrder)

/**
 * Recebe todos os dados preenchidos nos forms pelo utilizador, neste caso
 * o primeiro e segundo nome do utilizador, o seu endereço, email, telefone,
 * método de pagamento, se a order está paga, o id do restaurant e as meals
 * selecionadas, faz também as contas do preço total da orders, e acaba por chamar
 * o controller da order para enviar para a base de dados.
 */
router.post("/createOrder", orderController.addOrder);

/**
 * Renderiza a página chamando o controller da order
 * para carregar a respetiva order.
 */
router.get("/editOrder/:id", orderController.getById)

/**
 * Chama o order controller para fazer
 * o update dos dados da order.
 */
router.post("/editOrder/:id", orderController.updateOrder)

/**
 * Chama o order controller para fazer
 * o delete de uma respetiva order.
 */
router.post("/removeOrder/:id", orderController.deleteOrder)

/**
 * Renderiza apenas determinados orders,
 * para isso chama o order controller.
 */
router.get("/orders",  orderController.listByNameOrID);

module.exports = router;
