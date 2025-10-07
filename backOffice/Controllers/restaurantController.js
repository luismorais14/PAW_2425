/**
 * Controlador para gerenciar operações relacionadas a restaurantes.
 * Inclui criação, atualização, remoção e verificação de e-mails.
 */
const mongoose = require("mongoose");
const Restaurant = require("../models/restaurantModel");
const User = require("../models/userModel");
const Meal = require("../models/mealModel");
const path = require("path");
const fs = require("fs");
const restaurantController = {};

/**
 * Cria um novo restaurante.
 * Verifica se o e-mail já existe em outro restaurante.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
restaurantController.createRestaurant = async (req, res) => {
  try {
    const emailExists = await restaurantController.verifyEmailExists(req.body.email);
    if (emailExists) {
      return res.status(400).json({ error: "Email already exists in other restaurant!" });
    }

    const fullPhoneNumber = `${req.body.dial_code}${req.body.phone}`;
    const restaurant = new Restaurant({
        ...req.body,
        images: req.body.uploadedImages ? req.body.uploadedImages : [],
        contacts: {
          email: req.body.email,
          phone: fullPhoneNumber
        },
        status: "pendent"
    });

    const newRestaurant = await restaurant.save();
    
    const user = await User.findById(res.locals.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    user.restaurants.push(newRestaurant._id);
    await user.save();
    res.status(200).json({ success: "Created restaurant successfully!", id: newRestaurant._id});
  } catch (err) {

    if (err.message) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Error creating a restaurant!" });
    }
};

/**
 * retorna um restaurante baseado no id
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
restaurantController.getById = async (req, res) => {
  try {
    const id = req.params.id
    const restaurant = await Restaurant.findById(id);

    if (!restaurant) {
      console.log("Restaurant not found!");
      return;
    }

    return restaurant
  } catch (err) {
    console.error("Error findind restaurant", err);
    res.status(500).send("Error finding restaurant by ID");
  }
};

/**
 * Update a informação de um restaurante.
 * Verifica se o e-mail já existe em outro restaurante.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns {void}
 */
restaurantController.updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).send("Restaurant not found");
    }
    const updatedData = req.body;

    const emailExists = await restaurantController.verifyEmailExists(req.body.email, req.params.id);
    if (emailExists) {
      return res.status(400).json({ error: "Email already exists in other restaurant!" });
    }

    
    const fullPhoneNumber = `${req.body.dial_code}${req.body.phone}`;
    
    
    if(req.body.imagesToDelete) {
      let imagesToDelete = req.body.imagesToDelete;
      if (typeof imagesToDelete === "string") {
          try {
              imagesToDelete = JSON.parse(imagesToDelete);
          } catch (err) {
              console.error("Erro ao converter imagesToDelete para array:", err);
              imagesToDelete = [];
          }
      }

      for (const imgToDelete of imagesToDelete) {
        restaurant.images = restaurant.images.filter(img => img !== imgToDelete);
    }}

    if (req.body.uploadedImages) {
        updatedData.uploadedImages = updatedData.uploadedImages;

        if (!updatedData.images) updatedData.images = [];
        updatedData.images.push(...req.body.uploadedImages);
    }

    
    updatedData.contacts = {
      email: req.body.email || restaurant.contacts.email, 
      phone: fullPhoneNumber || restaurant.contacts.phone
    };

    if (!restaurant) {
      return res.status(404).send("Restaurant not found");
    }

    Object.keys(updatedData).forEach((key) => {
      if (Array.isArray(updatedData[key]) && Array.isArray(restaurant[key]) && key == "images" || key == "menu") {
        restaurant[key].push(...updatedData[key]);
      } else {
        restaurant[key] = updatedData[key];
      }
  })
    await restaurant.validate();
    await restaurant.save();

    res.status(200).json({ success: "Restaurant updated successfully!"});
  } catch (err) {
    console.error("Error updating restaurant", err);
    res.status(500).send("Erro ao atualizar restaurante");
  }
};

/**
 * Remove um restaurante.
 * Verifica se o restaurante existe e remove os funcionários associados.
 * Remove também as imagens do restaurante.
 * Remove as meals associados ao restaurante.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns{void}
 */
restaurantController.removeRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).send("Restaurant not found");
    }
    
    const user = await User.findById(res.locals.user.id);
    if (!user) {
      return res.status(404).send("User not found");
    }
    user.restaurants = user.restaurants.filter(restaurantId => restaurantId.toString() !== req.params.id);
    const employees = await User.find({role: "Employee", restaurants: req.params.id});

    for (const employee of employees) {
      await User.findByIdAndDelete(employee._id);
    }

    await user.save();

    for (const cat of Object.keys(restaurant.menu)) {
      for (const mealId of restaurant.menu[cat]) {
        await Meal.findByIdAndDelete(mealId);
      }
    }

    restaurant.images.forEach(img => {
      const fullPath = path.join(__dirname, '../public', img);
          fs.unlink(fullPath, (err) => {
            if (err) {
              console.error(`Error: ${fullPath}`, err);
            } else {
              console.log(`Image Deleted: ${fullPath}`);
            }
          });
    })
    
    await restaurant.deleteOne({ _id: req.params.id });

    console.log("deleted with sucess!");
    res.status(200).json({ success: "Restaurant deleted successfully!" });
  } catch (err) {
    console.error("Error findind restaurant", err);
    res.status(500).json("Error finding restaurant by ID");
  }
};

/**
 * Verifica se o email já existe em outro restaurante.
 * 
 * @param {Object} email 
 * @param {Object} restaurantID 
 * @returns{boolean}
 */
restaurantController.verifyEmailExists = async (email, restaurantID) => {
  if (restaurantID) {
    const existing = await Restaurant.findById(restaurantID);

    if (existing && existing.email === email) {
      return false; 
    }

    const restaurant = await Restaurant.findOne({ email: email});
    return restaurant !== null;
  }

  try {
    const restaurant = await Restaurant.findOne({ email: email });
    return restaurant !== null;
  } catch (err) {
    console.error("Error checking email existence", err);
    return false;
  }
}



module.exports = restaurantController;
