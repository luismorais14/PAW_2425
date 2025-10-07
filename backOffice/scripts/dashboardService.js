/**
 * Este ficheiro tem como objetivo fornecer todas as estatísticas necessárias
 * para mostrar na dashboard sobre um restaurant específico. 
 */

const mongoose = require("mongoose");
const User = require('../models/userModel');
const Order = require('../models/orderModel');
const Restaurant = require("../models/restaurantModel");

/**
 * Esta função conta todos os employee que pertencem
 * a um restaurante especifico.
 * 
 * @param {*} restaurantId o restaurante para contar os employee
 * @returns o número de employees
 */
async function totalEmployee(restaurantId) {
  return await User.countDocuments({
    role: "Employee",
    restaurants: new mongoose.Types.ObjectId(restaurantId),
  });
}

/**
 * Esta função conta todas as orders que pertencem
 * a um restaurante especifico. 
 * 
 * @param {*} restaurantId o restaurante para contar as orders
 * @returns o número de orders
 */
async function totalOrders(restaurantId) {
  const orders = await Order.find({
    idRestaurant: new mongoose.Types.ObjectId(restaurantId),
  });

  return {
    count: orders.length,
    orders: orders
  };
}

/**
 * Esta função conta o lucro total do restaurante
 * 
 * @param {*} orders as orders para contar o preço
 * @returns o lucro total
 */
async function totalProfit(orders) {
  let profit = 0;

  orders.forEach(order => {
    profit += order.price || 0;
  });

  return profit;
}

/**
 * Esta função tem como objetivo mostrar o top 5 funcionários
 * que estão associados a mais orders, neste caso os funcionários 
 * responsáveis por "vender mais".
 * 
 * @param {*} restaurantId o restaurante a verificar o top 5 funcionários
 * @returns o top 5 de funcionários
 */
async function listTopEmployee(restaurantId) {
  const employees = await User.find({
    role: "Employee",
    restaurants: new mongoose.Types.ObjectId(restaurantId),});

  const orders = await Order.find({ idRestaurant: new mongoose.Types.ObjectId(restaurantId)});

  const employeeStats = {};

  employees.forEach(empl => {
    employeeStats[empl._id.toString()] = {
      employee: empl,
      counter: 0,
    };
  })

  orders.forEach(order => {
    const empId = order.idEmployee?.toString();

    if (employeeStats[empId]) {
      employeeStats[empId].counter += 1;
    }
  })


  const sortedStats = Object.values(employeeStats).sort((a, b) => b.counter - a.counter);

  return sortedStats.slice(0, 5);
}

/**
 * Esta função tem como objetivo mostrar o top 3 de pratos, para 
 * isso foi verificado todas as orders associadas ao restaurante e contabilizado 
 * o número de pratos que apareceram mais vezes
 * 
 * @param {*} restaurantId o restaurante a verificar o top 3 de pratos
 * @returns o top 3 pratos do restaurant
 */
async function listTopDishs(restaurantId) {
  const orders = await Order.find({ idRestaurant: new mongoose.Types.ObjectId(restaurantId)});

  const dishCount = {};

  orders.forEach(order => {
    if (Array.isArray(order.items)) {
      order.items.forEach(item => {
        const itemID = item.idMeal;

        if (!dishCount[itemID]) {
          dishCount[itemID] = {
            idMeal: itemID,  
            name: item.name,
            counter: 0
          };
        }

        dishCount[itemID].counter += 1;
      });
    }
  });

  const sortedStats = Object.values(dishCount).sort((a, b) => b.counter - a.counter);

  return sortedStats.slice(0, 3);
}


module.exports = {
  totalEmployee,
  totalOrders,
  totalProfit,
  listTopEmployee,
  listTopDishs
};
