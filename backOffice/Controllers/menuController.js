/**
 * Controller para gerir refeições num restaurante.
 */
const mongoose = require('mongoose');
const Meal = require("../models/mealModel");
const restaurantController = require("./restaurantController")
const path = require('path')
const fs = require('fs');
const { error } = require('console');


const  menuController = {};

/**
 * Obtém uma refeição pelo ID.
 * 
 * @param {Number/String} id 
 * @returns 
 */
menuController.getById = async (id) => {
    try {
        const meal = await Meal.findById(id);
        return meal;
    } catch (err) {
        console.error("Error finding restaurant", err);
        return null;
    }
}

/**
 * Remove uma refeição do banco de dados.
 * 
 * @param {Object} req 
 * @param {Object} res
 */
menuController.deleteMeal = async (req, res) => {
    try {
        const { idMeal} = req.params;
        const meal = await Meal.findById(idMeal);
        

        if (!meal) {
            return res.status(404).json({error: "Meal not found"})
        }
        
        const category = meal.category;
        if (!category) {
            return res.status(400).json({ error: "Invalid category for the meal." });
        }

        if (meal.images) {
            meal.images.forEach(img => {
                const fullPath = path.join(__dirname, '../public', img);
                fs.unlink(fullPath, (err) => {
                    if (err) {
                        console.error(`Error: ${fullPath}`, err);
                    } else {
                        console.log(`Image deleted: ${fullPath}`);
                    }
                });
            })
        }
        await Meal.findByIdAndDelete(idMeal)
        const restaurant = await restaurantController.getById(req, res)

        if (!restaurant) {
            return res.status(404).json({error: "Restaurant not found"})
        } else if (!restaurant.menu[category]) {
            return res.status(400).json({ error: "Invalid category" });
        }

        restaurant.menu[category] = restaurant.menu[category].filter(meal => meal != idMeal)
        await restaurant.save()
        res.status(200).json({success: "Meal deleted successfully!"})
    } catch(err) {
        res.status(500).json({error: "Error deleting meal!"})
    }
}

/**
 * Adiciona uma nova refeição ao menu do restaurante.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns 
 */
menuController.addMeal = async (req, res) => {
    try {
        const restaurant = await restaurantController.getById(req, res)

        if (!restaurant) {
            return res.status(404).json({error: "Restaurant not found"})
        }
        
        try {
            await verifyNameExists(req.body.name, restaurant)
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }

        const meal = new Meal({
            ...req.body,
            images: req.body.uploadedImages
        });

        const category = req.body.category;

        if (!category) {
            return res.status(400).json({ error: "Category is required" });
        } else if (!restaurant.menu[category]) {
            return res.status(400).json({ error: "Invalid category" });
        }
    
        restaurant.menu[category].push(meal._id);

        await restaurant.save();
        await meal.save(); 

        res.status(200).json({ success: "Created meal successfully!" });
    } catch (err) {
        console.log("Error creating a meal!", err);

        if (err.message) {
            return res.status(400).json({ error: err.message });
        }
        res.status(500).json({ error: "Error creating a meal!" });
    }
} 

/**
 * Atualiza uma refeição existente no menu do restaurante.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns 
 */
menuController.updateMeal = async (req, res) => {
    const updatedData = req.body

    try {

        const meal = await Meal.findById(req.params.idMeal);
        if (!meal) {
            return res.status(404).json({error: "Meal not found"});
        }

        const restaurant = await restaurantController.getById(req, res)
        if (!restaurant) {
            return res.status(404).json({error: "Restaurant not found"})
        }

        try {
            await verifyNameExistsOnUpdate(req.body.name, restaurant, req.params.idMeal)
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }

        if(req.body.imagesToDelete) {
            updatedData.imagesToDelete.forEach(imgToDelete => {
                meal.images = meal.images.filter(img => img !== imgToDelete);
        })}

        if (req.body.uploadedImages) {
            updatedData.images = req.body.uploadedImages
        }

        Object.keys(updatedData).forEach((key) => {
            if (key == "images" && Array.isArray(updatedData[key]) && Array.isArray(meal[key])) {
                meal[key].push(...updatedData[key]);
            } else {
                meal[key] = updatedData[key];
            }
        })
        await meal.validate();
        await meal.save();
        res.status(200).json({success: "Meal updated successfully!"});
    } catch (err) {
        console.error("Error updating Meal", err);

        if (err.message) {
            return res.status(400).json({error: err.message});
        }
        res.status(500).json({error: "Error updating Meal"});
    }
}

/**
 * Retorna as refeições de um restaurante específico.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns 
 */
menuController.getMealsInRestaurant = async (req, res) => {
    try {
        const restaurant = await restaurantController.getById(req, res)
        const categories = Object.keys(restaurant.menu);
        let category = req.query.category;

        if (!restaurant) {
            return res.status(404).json({ error: 'Restaurant not found.' })
        }

        if (!category) {

            const nonEmptyCategory = categories.find(cat => restaurant.menu[cat].length > 0);

            if (nonEmptyCategory) {
                category = nonEmptyCategory;
            } else {
                category = "Meat";
            }
        }

        const meals = await Meal.find({ _id: { $in: restaurant.menu[category] } })
        

        res.render("Restaurant/menu", {meals: meals, idRest: req.params.id, error: req.query.error, success: req.query.success, name: restaurant.name, id: res.locals.restaurant.id, userId: res.locals.user.id, category: category})
    } catch (err) {
        console.error(err)
        return res.status(500).send({ error: "Error getting Meals." })
    }
}

/**
 * Retorna um array de refeições por categoria de um restaurante específico.
 * 
 * @param {Number/String} restaurantId 
 * @returns 
 */
menuController.getMealsArrayByRestaurantId = async (restaurantId) => {
    try {
        const restaurant = await restaurantController.getById({ params: { id: restaurantId } }, {});
        
        if (!restaurant) {
            return null;
        }

        const mealsByCategory = {Meat: [], Fish: [], Vegan: [], Entries:[], Dessert:[]};

        for (const cat of Object.keys(restaurant.menu)) {
            for (const mealId of restaurant.menu[cat]) {
                const meal = await Meal.findById(mealId);
                if (meal) {
                    mealsByCategory[cat].push(meal);
                }
            }
        }

        return mealsByCategory;
    } catch (err) {
        console.error("Error getting meals for order:", err);
    }
}

/**
 * Renderiza a página de uma refeição específica.
 * Mostra os detalhes da refeição, incluindo informações nutricionais.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @returns 
 */
menuController.showMeal = async (req, res) => {
    try {
        const meal = await menuController.getById(req.params.idMeal);
        if (!meal) {
            return res.status(404).json({ error: "Meal not found" });
        }

        
        const getIngredientInfo = async (ingredient) => {
            try {
                const response = await fetch(`https://api.spoonacular.com/food/ingredients/${ingredient.id}/information?amount=${ingredient.amount}&unit=${ingredient.unit}&apiKey=${process.env.APIKEY_SPOON}`);
                const data = await response.json();
                return {
                    id: ingredient.id,
                    name: ingredient.name,
                    amount: ingredient.amount,
                    unit: ingredient.unit,
                    nutrients: data.nutrition?.nutrients || [],
                    caloricBreakdown: data.nutrition?.caloricBreakdown || {}
                };
            } catch (error) {
                console.error("Erro ao buscar info de ingrediente:", error);
                return null;
            }
        };

        const enrichedIngredients = await Promise.all(
            meal.ingredients.map(getIngredientInfo)
        );

        const totals = {
            Calories: {
                amount: 0,
                unit: "kcal"
            },
            Protein: {
                amount: 0,
                unit: "g"
            },
            Fat: {
                amount: 0,
                unit: "g"
            },
            Carbohydrates: {
                amount: 0,
                unit: "g"
            },
            percentProtein: {  
                    amount: 0,
                    unit: "%"
            },
            percentFat: {
                amount: 0,
                unit: "%"
            },
            percentCarbs: {
                amount: 0,
                unit: "%"
            }
        };
        for (const ingredient of enrichedIngredients) {
            if (!ingredient) continue;

            for (const nutrient of ingredient.nutrients) {
                if (nutrient.name in totals) {
                    totals[nutrient.name].amount += nutrient.amount;
                }
            }    
            totals.percentProtein.amount += ingredient.caloricBreakdown.percentProtein || 0;
            totals.percentFat.amount += ingredient.caloricBreakdown.percentFat || 0;
            totals.percentCarbs.amount += ingredient.caloricBreakdown.percentCarbs || 0;
        }

        console.log(meal);

        res.render("Restaurant/mealPage", {meal: meal, nutrients: totals});
        
    } catch (err) {
        console.error("Error showing meal:", err);
        res.status(500).json({ error: "Error showing meal" });
    }
}
module.exports = menuController;

/**
 * verifica se o nome da refeição já existe no menu do restaurante.
 * 
 * @param {String} name 
 * @param {Object} restaurant 
 * @returns 
 */
async function verifyNameExists(name, restaurant) {
    for (const cat of Object.keys(restaurant.menu)) {
        for (const mealId of restaurant.menu[cat]) {
            const mealToVerify = await Meal.findById(mealId);
            if (mealToVerify && mealToVerify.name === name) {
                throw new Error("Meal name already exists in the restaurant's menu.");
            }
        }
    }
}

async function verifyNameExistsOnUpdate(name, restaurant, id) {
    for (const cat of Object.keys(restaurant.menu)) {
        for (const mealId of restaurant.menu[cat]) {
            const mealToVerify = await Meal.findById(mealId);
            if (mealToVerify && mealToVerify.name === name && mealToVerify._id.toString() !== id) {
                throw new Error("Meal name already exists in the restaurant's menu.");
            }
        }
    }
    }