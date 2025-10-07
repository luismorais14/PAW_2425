const restaurantController = require("../Controllers/restaurantController");
const menuController = require("../Controllers/menuController");
const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const config = require("../jwt_secret/config");
const { listTopDishs } = require("../scripts/dashboardService");
const Restaurant = require("../models/restaurantModel");
const Review = require("../models/reviewModel");
const authController = require("../Controllers/authController");
const { log } = require("debug");

const apiController = {};

apiController.getRestaurant = async (req, res) => {
  try {
    const restaurant = await restaurantController.getById(req, res);

    const reviews = await Review.find({ restaurant: restaurant._id });

    let totalRating = 0;
    let totalReviews = 0;

    reviews.forEach((review) => {
      totalRating += review.rating;
      totalReviews++;
    });

    const averageRating = Math.round((totalRating / totalReviews) * 100) / 100;

    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const meals = await menuController.getMealsArrayByRestaurantId(
      restaurant.id
    );
    const topDish = await listTopDishs(restaurant.id);

    let finalDish = [];

    for (const dish of topDish) {
      const find = await menuController.getById(dish.idMeal.toString());

      if (find) {
        finalDish.push(find);
      }
    }

    res.json({
      restaurant,
      meals,
      topDish: finalDish,
      averageRating,
      totalReviews,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

apiController.getMeal = async (req, res) => {
  try {
    const meal = await menuController.getById(req.params.idMeal);

    if (!meal) {
      return res.status(404).json({ error: "Meal not found!" });
    }

    const apiKey = "4c63962ea57e46a197b71bc1742ef8c7";

    const getIngredientInfo = async (ingredient) => {
      try {
        const response = await fetch(
          `https://api.spoonacular.com/food/ingredients/${ingredient.id}/information?amount=${ingredient.amount}&unit=${ingredient.unit}&apiKey=${process.env.APIKEY_SPOON}`
        );
        const data = await response.json();
        return {
          id: ingredient.id,
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          nutrients: data.nutrition?.nutrients || [],
          caloricBreakdown: data.nutrition?.caloricBreakdown || {},
        };
      } catch (error) {
        console.error("Error finding meal information:", error);
        return null;
      }
    };

    const enrichedIngredients = await Promise.all(
      meal.ingredients.map(getIngredientInfo)
    );

    const totals = {
      Calories: {
        amount: 0,
        unit: "kcal",
      },
      Protein: {
        amount: 0,
        unit: "g",
      },
      Fat: {
        amount: 0,
        unit: "g",
      },
      Carbohydrates: {
        amount: 0,
        unit: "g",
      },
      percentProtein: {
        amount: 0,
        unit: "%",
      },
      percentFat: {
        amount: 0,
        unit: "%",
      },
      percentCarbs: {
        amount: 0,
        unit: "%",
      },
    };

    for (const ingredient of enrichedIngredients) {
      if (!ingredient) continue;

      for (const nutrient of ingredient.nutrients) {
        if (nutrient.name in totals) {
          totals[nutrient.name].amount += nutrient.amount;
        }
      }
      totals.percentProtein.amount +=
        ingredient.caloricBreakdown.percentProtein || 0;
      totals.percentFat.amount += ingredient.caloricBreakdown.percentFat || 0;
      totals.percentCarbs.amount +=
        ingredient.caloricBreakdown.percentCarbs || 0;
    }

    console.log(meal);

    res.json({
      meal: meal,
      nutrients: totals,
    });
  } catch (error) {
    res.status(500).json({ error: "Error showing meal" });
  }
};

apiController.login = async (req, res) => {
  try {
    const inputEmail = req.body.email;

    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(inputEmail)) {
      return res.status(403).json({ error: "Incorrect email format" });
    }

    const user = await User.findOne({ email: inputEmail });

    if (!user) {
      return res.status(403).json({ error: "Incorrect email or password!" });
    }

    const passwordIsValid = bcrypt.compareSync(
      req.body.password,
      user.password
    );

    if (!passwordIsValid) {
      return res.status(403).json({ error: "Invalid email or password!" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, config.secret, {
      expiresIn: 86400,
    });

    res.cookie("auth-token", token, { maxAge: 86400000, httpOnly: true });

    res.status(200).send({ auth: true, token: token });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error on the server!");
  }
};

apiController.register = async (req, res) => {
  try {
    const email = req.body.email;

    const emailExists = await User.findOne({ email: email });
    if (emailExists) {
      return res.status(403).json({ error: "This email already exists!" });
    }

    const hashedPassword = bcrypt.hashSync(req.body.password, 8);

    const user = await User.create({
      name: req.body.name,
      email: email,
      password: hashedPassword,
      age: req.body.age || null,
      phoneNumber: req.body.phoneNumber || null,
      role: "User",
    });

    const token = jwt.sign({ id: user._id, role: user.role }, config.secret, {
      expiresIn: 86400,
    });

    res.status(200).send({ auth: true, token: token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error while register" });
  }
};

apiController.getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ status: true });

    return res.json(restaurants);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error getting restaurants" });
  }
};

apiController.addToCart = async (req, res) => {
  try {
    const data = req.body;

    await cartController.addMealToCart(data, res);
  } catch (err) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

apiController.deleteItem = async (req, res) => {
  try {
    const data = req.body;

    await cartController.removeMeal(data, res);
  } catch (err) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

apiController.removeFromCart = async (req, res) => {
  try {
    await cartController.deleteCart(req, res);
  } catch (err) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

apiController.showMeal = async (req, res) => {
  try {
    const meal = await menuController.getById(req.params.idMeal);

    if (!meal) {
      return res.status(404).json({ error: "Meal not found!" });
    }

    const apiKey = "4c63962ea57e46a197b71bc1742ef8c7";

    const getIngredientInfo = async (ingredient) => {
      try {
        const response = await fetch(
          `https://api.spoonacular.com/food/ingredients/${ingredient.id}/information?amount=${ingredient.amount}&unit=${ingredient.unit}&apiKey=${apiKey}`
        );
        const data = await response.json();
        return {
          id: ingredient.id,
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          nutrients: data.nutrition?.nutrients || [],
          caloricBreakdown: data.nutrition?.caloricBreakdown || {},
        };
      } catch (error) {
        console.error("Error finding meal information:", error);
        return null;
      }
    };

    const enrichedIngredients = await Promise.all(
      meal.ingredients.map(getIngredientInfo)
    );

    const totals = {
      Calories: {
        amount: 0,
        unit: "kcal",
      },
      Protein: {
        amount: 0,
        unit: "g",
      },
      Fat: {
        amount: 0,
        unit: "g",
      },
      Carbohydrates: {
        amount: 0,
        unit: "g",
      },
      percentProtein: {
        amount: 0,
        unit: "%",
      },
      percentFat: {
        amount: 0,
        unit: "%",
      },
      percentCarbs: {
        amount: 0,
        unit: "%",
      },
    };

    for (const ingredient of enrichedIngredients) {
      if (!ingredient) continue;

      for (const nutrient of ingredient.nutrients) {
        if (nutrient.name in totals) {
          totals[nutrient.name].amount += nutrient.amount;
        }
      }
      totals.percentProtein.amount +=
        ingredient.caloricBreakdown.percentProtein || 0;
      totals.percentFat.amount += ingredient.caloricBreakdown.percentFat || 0;
      totals.percentCarbs.amount +=
        ingredient.caloricBreakdown.percentCarbs || 0;
    }

    console.log(meal);

    res.json({
      meal: meal,
      nutrients: totals,
    });
  } catch (error) {
    res.status(500).json({ error: "Error showing meal" });
  }
};

apiController.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ err: "Invalid token" });
    }
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ err: "Token expired" });
    }
    res.status(500).json({ err: "Internal server error" });
  }
};

apiController.deleteUser = async (req, res) => {
  try {
    const id = req.body.id;

    console.log("ID dentro do controller: " + id);

    await User.deleteOne({ _id: id });

    res.json({ message: "Users deleted!" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting." });
  }
};

apiController.resetPassword = async (req, res) => {
  try {
    const { userId, newPassword, currentPassword } = req.body;
    if (!userId || !newPassword || !currentPassword) {
      return res
        .status(400)
        .json({ error: "User ID and new password are required." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const passwordIsValid = bcrypt.compareSync(currentPassword, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 8);
    user.password = hashedPassword;
    await user.save();
    res.status(200).json({ message: "Password reset successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error resetting password" });
  }
};

apiController.updateUser = async (req, res) => {
  try {
    const userId = req.body.id;
    const { email, address, phoneNumber } = req.body.newFields;

    console.log(req.body);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    if (email) {
      const emailExists = await User.findOne({ email: email });
      if (emailExists && emailExists._id.toString() !== userId) {
        return res.status(400).json({ error: "Email already exists." });
      }

      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format." });
      }
    }

    user.address = address;
    user.email = email || user.email;
    user.phoneNumber = phoneNumber;

    await user.save();
    res.status(200).json({ message: "User updated successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error updating user" });
  }
};

module.exports = apiController;
