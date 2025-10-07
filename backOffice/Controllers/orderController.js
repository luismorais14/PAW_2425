const mongoose = require("mongoose");
const Order = require("../models/orderModel");
const Cart = require("../models/cartModel");
const User = require("../models/userModel");
const menuController = require("../Controllers/menuController");
const Restaurant = require("../models/restaurantModel");

const orderController = {};

orderController.renderCreateOrder = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(res.locals.restaurant.id);
    const meals = await menuController.getMealsArrayByRestaurantId(
      restaurant.id
    );

    res.render("orders.EJS/createOrders", {
      restaurant,
      name: restaurant.name,
      id: restaurant.id,
      userId: res.locals.user.id,
      meals,
    });
  } catch (err) {
    res.status(500).send("Error loading create order page.");
  }
};

/**
 * Esta função cria uma nova order, e associa
 * essa order ao funcionário que a está a criar
 * e ao restaurante atual.
 *
 * @param {*} data dados da order
 * @param {*} res objeto de resposta
 */
orderController.addOrder = async (req, res) => {
  try {
    const {
      customerFirstName,
      customerLastName,
      customerAddress,
      customerEmail,
      customerPhone,
      paymentMethod,
      state,
      paid,
      restaurantId,
      mealsData,
    } = req.body;

    const meals = JSON.parse(mealsData);

    console.log(meals);

    const items = [];
    let price = 0;

    meals.forEach((meal) => {
      if (meal.notUseMultiply === "on") {
        price += meal.price * meal.amount;
      } else {
        priceMeal = Number(meal.price);

        const costFullDose = Number(priceMeal * Number(meal.multiply));

        amount = meal.amount;

        while (amount > 0) {
          if (amount >= 1) {
            price += costFullDose;
            amount -= 1;
          } else {
            price += priceMeal;
            amount = 0;
          }
        }
      }

      items.push({
        idMeal: new mongoose.Types.ObjectId(meal.mealId),
        quantity: meal.amount,
        name: meal.name,
      });
    });

    const data = {
      customerFirstName,
      customerLastName,
      customerAddress,
      customerEmail,
      customerPhone,
      paymentMethod,
      paid,
      state,
      restaurantId,
      items,
      price,
    };

    data.idRestaurant = [res.locals.restaurant.id];
    data.idEmployee = [res.locals.user.id];

    const order = new Order(data);

    order
      .save()
      .then((value) => {
        console.log("Successfully created an order!");
        res.redirect(`/restaurant/${data.restaurantId}/listOrders`);
      })
      .catch((err) => {
        console.log("Error creating an order!", err);
        res.redirect(`/restaurant/${data.restaurantId}/createOrder`);
      });
  } catch (err) {
    res.redirect(`/restaurant/${data.restaurantId}/createOrder`);
  }
};

/**
 * Esta função lista todos os pedidos de um restaurante com
 * paginação, sendo que cada página vai receber então
 * 10 orders.
 *
 * @param {*} req recebe a page
 * @param {*} res objeto de resposta
 */
orderController.listOrders = async (req, res) => {
  try {
    const myRestaurant = await Restaurant.findById(res.locals.restaurant.id);

    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skipOrders = (page - 1) * limit;
    const found = true;

    const orders = await Order.find({ idRestaurant: res.locals.restaurant.id })
      .sort({ date: -1 })
      .skip(skipOrders)
      .limit(limit);

    const totalOrder = await Order.countDocuments({
      idRestaurant: res.locals.restaurant.id,
    });
    const totalPages = Math.ceil(totalOrder / limit);

    res.render("orders.EJS/listOrders", {
      orders,
      currentPage: page,
      totalPages,
      totalOrder,
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
      found,
      myRestaurant,
    });
  } catch (err) {
    console.log("Error fetching paginated orders!", err);
    res.redirect(`/restaurant/${res.locals.restaurant.id}/listOrders`);
  }
};

/**
 * Esta função procura todas as orders que possam ter o parametro
 * id, ou primeiro ou ultimo nome igual a algum existente
 * na base de dados, dando assim render as orders correspondentes.
 *
 * @param {*} req nome ou id a pesquisar
 * @param {*} res objeto de resposta
 * @returns se nenhum objeto for procurado
 */
orderController.listByNameOrID = async (req, res) => {
  try {
    const myRestaurant = await Restaurant.findById(res.locals.restaurant.id);

    const search = req.query.search;
    const orders = [];
    let found = false;

    if (!search || search.trim() === "") {
      return res.redirect(`/restaurant/${res.locals.restaurant.id}/listOrders`);
    }

    const Orders = await Order.find({
      idRestaurant: res.locals.restaurant.id,
    }).sort({ paid: 1, _id: 1 });

    Orders.forEach((order) => {
      if (
        order.customerFirstName == search ||
        order.customerLastName == search ||
        order.id == search
      ) {
        orders.push(order);
        found = true;
      }
    });

    res.render("orders.EJS/listOrders", {
      orders,
      found,
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
      myRestaurant,
    });
  } catch (err) {
    console.log("Error fetching paginated orders!", err);
    res.redirect(`/restaurant/${res.locals.restaurant.id}/listOrders`);
  }
};

/**
 * Esta função procura uma order pelo seu id.
 *
 * @param {*} req id da order
 * @param {*} res objeto de resposta
 * @returns return se a order não for encontrada
 */
orderController.getById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(res.locals.restaurant.id);
    const order = await Order.findById(req.params.id);

    if (!order) {
      return;
    }

    const meals = await menuController.getMealsArrayByRestaurantId(
      res.locals.restaurant.id
    );

    res.render("orders.EJS/manageIndividualOrder", {
      order,
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
      meals,
      restaurant,
    });
  } catch (err) {
    res.status(500).send("Error finding user by ID");
  }
};

/**
 * Esta função remove a order da base de dados
 * através do seu id, caso o mesmo seja encontrado.
 *
 * @param {*} req o id da order
 * @param {*} res objeto de resposta
 * @returns  caso não seja encontrada a order
 */
orderController.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found");
    }

    res.redirect(`/restaurant/${req.body.restaurantId}/listOrders`);
  } catch (err) {
    res.status(500).send("Error deleting order");
  }
};

/**
 * Esta funcao atualiza uma order existente, e faz novamente
 * o cálculo do preço final da order
 *
 * @param {*} req os novos dados
 * @param {*} res objeto de resposta
 * @returns caso a order não seja encontra
 */
orderController.updateOrder = async (req, res) => {
  try {
    const update = {
      customerFirstName: req.body.customerFirstName,
      customerLastName: req.body.customerLastName,
      customerAddress: req.body.customerAddress,
      customerEmail: req.body.customerEmail,
      customerPhone: req.body.customerPhone,
      paymentMethod: req.body.paymentMethod,
      state: req.body.state,
      paid: req.body.paid,
    };

    const meals = JSON.parse(req.body.mealsData);

    console.log(meals);

    const items = [];
    let price = 0;

    meals.forEach((meal) => {
      if (meal.notUseMultiply === "on") {
        price += meal.price * meal.amount;
      } else {
        priceMeal = Number(meal.price);

        const costFullDose = Number(priceMeal * Number(meal.multiply));

        amount = meal.amount;

        while (amount > 0) {
          if (amount >= 1) {
            price += costFullDose;
            amount -= 1;
          } else {
            price += priceMeal;
            amount = 0;
          }
        }
      }

      items.push({
        idMeal: new mongoose.Types.ObjectId(meal.mealId),
        quantity: meal.amount,
        name: meal.name,
      });
    });

    update.items = items;
    update.price = price;

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });

    if (!order) {
      return res.status(404).send("Order not found");
    }

    console.log("Order successfully updated!");
    res.redirect(`/restaurant/${req.body.restaurantId}/listOrders`);
  } catch (err) {
    res.status(500).send("Error updating order");
  }
};

// api--------------------------------------------------

orderController.ApiGetOrdersUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { rest, direction, statePayment, from, to } = req.query;

    if (!userId) {
      return res.status(400).json({ error: "Log In Please" });
    }

    const sort = direction === "Recent" ? -1 : 1;
    let filter = { idUser: userId };

    console.log(rest);
    if (rest && rest !== "all") {
      filter.idRestaurant = rest;
    }

    if (
      statePayment &&
      statePayment !== "All" &&
      statePayment !== "Cancelled"
    ) {
      filter.paid = statePayment === "Paid";
      filter.state = { $ne: "cancel" };
    } else if (statePayment === "Cancelled") {
      filter.state = "cancel";
    }

    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);
      filter.date = {
        $gte: fromDate,
        $lte: toDate,
      };
    }
    console.log("Filter:", filter);
    console.log(filter);
    const orders = await Order.find(filter).sort({ date: sort });
    res.json(orders);
  } catch (err) {
    res.json({ error: "Not found" });
  }
};

orderController.apiCreateOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ idUser: req.query.idUser });

    if (!cart) {
      return res.status(404).json({ error: "Cart not found!" });
    }

    const restaurant = await Restaurant.findById(cart.idRestaurant);

    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found!" });
    }

    res.json({ cart, restaurant });
  } catch (err) {
    res.status(500).json({ error: "Error loading data!" });
  }
};

orderController.apiFinishOrder = async (req, res) => {
  try {
    const {
      idUser,
      idRestaurant,
      items,
      price,
      paymentMethod,
      deliveryMethod,
    } = req.body;

    const user = await User.findById(idUser);

    if (!user.email && !user.phoneNumber) {
      return res.status(405).json({ error: "Missing User Contacts!" });
    }

    if (!user.address && deliveryMethod == "Domicílio") {
      return res.status(405).json({ error: "Missing User Address!" });
    }

    if (!items || !price || !paymentMethod || !deliveryMethod) {
      return res.status(405).json({ error: "Missing User Data!" });
    }

    if (!user) {
      return res.status(404).json({ error: "User not found!" });
    }

    if (user.blockUntil && new Date(user.blockUntil) > new Date()) {
      return res
        .status(403)
        .json({ error: `User is blocked until ${user.blockUntil}` });
    }

    const blockUntil = await checkAndBlockUser(idUser);

    if (blockUntil) {
      return res
        .status(403)
        .json({ error: `User blocked until ${blockUntil}` });
    }

    if (paymentMethod == "Money" || paymentMethod == "MBway") {
      paid = false;
    } else {
      paid = true;
    }

    const data = {
      customerFirstName: user.name,
      customerLastName: user.name,
      customerAddress: user.address,
      customerEmail: user.email,
      customerPhone: user.phoneNumber,
      paymentMethod,
      deliveryMethod,
      paid,
      idRestaurant: idRestaurant,
      items,
      state: "not delivered",
      idUser: idUser,
      price,
    };

    const order = new Order(data);

    console.log(order);

    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Error creating order!" });
  }
};

async function checkAndBlockUser(userID) {
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const canceledOrders = await Order.find({
    idUser: userID,
    state: "cancel",
    date: { $gte: oneMonthAgo },
  });

  if (canceledOrders.length >= 5) {
    const blockUntil = new Date();
    blockUntil.setMonth(blockUntil.getMonth() + 2);

    await User.findByIdAndUpdate(userID, { blockUntil });
    return blockUntil;
  }

  return null;
}

orderController.ApiUpdateState = async (req, res) => {
  try {
    const { id } = req.params;
    const { state } = req.body;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.state = state;

    await order.save();
    res.json({ message: "Order updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

orderController.ApiGetRestaurantsOrderedByUser = async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(400).json({ error: "Log In Please" });
    }

    const orders = await Order.find({ idUser: userId })
      .populate({
        path: "idRestaurant",
        select: "_id name",
      })
      .sort({ date: -1 });

    const restaurantMap = new Map();
    orders.forEach((order) => {
      const restaurant = order.idRestaurant;
      if (restaurant && !restaurantMap.has(restaurant._id.toString())) {
        restaurantMap.set(restaurant._id.toString(), restaurant);
      }
    });

    
    const uniqueRestaurants = Array.from(restaurantMap.values());

    res.json(uniqueRestaurants);
    } catch (err) {
        res.status(500).json({ error: "Error fetching restaurants" });
    }
}

orderController.ApiGetOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findById(id)

        if (order.idUser.toString() !== req.userId) {
            return res.status(403).json({ error: "You do not have permission to access this order" });
        }
        
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: "Internal server error!" });
    }
}

module.exports = orderController;
