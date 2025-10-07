const Restaurant = require("../models/restaurantModel");
const User = require("../models/userModel")

const jwt = require("jsonwebtoken");
const config = require("../jwt_secret/config");

/**
 * Middleware para carregar os dados do restaurante
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 */
const loadRestaurantData = async (req, res, next) => {
  try {
    if (req.params.id) {
      const restaurant = await Restaurant.findById(req.params.id);
      if (restaurant) {
        res.locals.restaurant = {
          name: restaurant.name,
          id: restaurant._id
        };
      }
    }
    next();
  } catch (error) {
    console.error("Error loading restaurant data:", error);
    next();
  }
};

/**
 * Middleware para carregar os dados do utilizador
 * Verifica se o utilizador está autenticado e carrega os dados do utilizador
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 */
const loadUserData = async (req, res, next) => {
  try {
    const token = req.cookies["auth-token"];
      const decoded = jwt.verify(token, config.secret);
      const userId = decoded.id;
      const userName = await User.findById(userId);
      if (userName) {
        res.locals.user = {
          name: userName.name,
          id: userName._id,
          email: userName.email,
          phoneNumber: userName.phoneNumber,
          restaurants: userName.restaurants,
          password: userName.password,
          role: userName.role
        }
      }
      next();
  } catch (err) {
    console.error("Error loading user data.");
    next();
    
  }

}

module.exports = {
  loadRestaurantData, loadUserData
};