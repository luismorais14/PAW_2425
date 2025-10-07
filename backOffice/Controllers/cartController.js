const mongoose = require('mongoose');
const Cart = require("../models/cartModel");
const Meal = require("../models/mealModel");
const menuController = require("../Controllers/menuController");

const cartController = {};

cartController.addCart = async (data) => {
    const cart = new Cart(data);
    return await cart.save();
};

cartController.removeMeal = async (req, res) => {
    try {
        const data = req.body;

        const cart = await Cart.findOne({ idUser: data.idUser });

        if (!cart) {
            return res.status(404).json({ error: "Cart not found!" });
        }

        const index = cart.items.findIndex(item => item.idMeal == data.idMeal);

        if (index === -1) {
            return res.status(404).json({ error: "Item not found!" });
        }

        const meal = await Meal.findById(data.idMeal);

        if (!meal) {
            return res.status(404).json({ error: "Meal not found!" });
        }

        if (meal.notUseMultiply === 'off') {
            if (cart.items[index].quantity - 0.5 === 0) {
                cart.items.splice(index, 1);
            } else {
                cart.items[index].quantity -= 0.5;
            }
        } else {
            if (cart.items[index].quantity - 1 === 0) {
                cart.items.splice(index, 1);
            } else {
                cart.items[index].quantity -= 1;
            }
        }


        await cart.save();

        res.json({ cart });
    } catch (err) {
        res.status(500).json({ error: "Error removing meal!" });
    }
}

cartController.addMealToCart = async (req, res) => {
    try {
        const data = req.body;

        let exists = false;
        let userCart = await Cart.findOne({ idUser: data.idUser });

        if (!userCart) {
            const newCartData = {
                idUser: data.idUser,
                idRestaurant: data.idRestaurant,
                items: [{
                    idMeal: data.idMeal,
                    quantity: data.quantity,
                    name: data.name,
                    price: data.price,
                }],
            };

            const newCart = await cartController.addCart(newCartData);

            return res.json(newCart);
        }

        const meal = await Meal.findById(data.idMeal);

        userCart.items.forEach(item => {
            if (item.idMeal === data.idMeal) {
                if (meal.notUseMultiply === 'on') {
                    item.quantity += data.quantity;
                    item.price += data.price
                    exists = true;
                } else {
                    item.quantity += data.quantity;
                    priceHalf = data.price
                    priceFull = priceHalf * data.multiply
                    many = item.quantity / 0.5;

                    item.price = 0;
                    while (many > 0) {
                        if (many >= 2) {
                            item.price += priceFull;
                            many -= 2;
                        } else {
                            item.price += priceHalf;
                            many -= 1;
                        }
                    }
                    console.log(item);
                    exists = true;
                }
            }
        })

        if (exists === false) {

            if (data.idRestaurant != userCart.idRestaurant) {
                return;
            }

            userCart.items.push({
                idMeal: data.idMeal,
                quantity: data.quantity,
                name: data.name,
                price: data.price,
            });
        }

        userCart.creationDate = new Date();

        await userCart.save();

        res.json(userCart);
    } catch (err) {
        res.status(500).json({ error: "Error adding meal to cart!" });
    }
};

cartController.listCartMeals = async (req, res) => {
    try {
        const cart = await Cart.findOne({ idUser: req.params.id });

        if (!cart) {
            return res.status(404).json({ error: "Cart is empty or not found" });
        }

        const meals = [];

        for (const item of cart.items) {
            let meal = await Meal.findById(item.idMeal);

            if (meal) {
                const mealObj = meal.toObject();
                mealObj.quantity = item.quantity;
                meals.push(mealObj);
            }
        }

        res.json({ meals: meals, cart: cart });
    } catch (err) {
        res.status(500).json({ error: "Error listing cart!" });
    }
};

cartController.deleteCart = async (req, res) => {
    try {
        const cartDeleted = await Cart.findOneAndDelete({ idUser: req.params.id });

        if (!cartDeleted) {
            return res.status(404).json({ error: "Cart not found" });
        }

        return res.json(cartDeleted);
    } catch (err) {
        res.status(500).json({ error: "Error deleting cart!" });
    }
}

cartController.loadMealPage = async (req, res) => {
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

        res.json({
            meal: meal,
            nutrients: totals
        })
    } catch (error) {
        res.status(500).json({ error: "Error showing meal" });
    }
}

module.exports = cartController;