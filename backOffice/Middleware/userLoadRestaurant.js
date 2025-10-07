const restaurantController = require("../Controllers/restaurantController")
const userController = require("../Controllers/userController")

/**
 * Middleware que carrega um restaurante com ID e verifica se o usuário tem acesso.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @param {Function} next 
 * @returns {Promise<void>} 
 */
async function userLoadRestaurant(req, res, next) {
    try {
        const restaurant = await restaurantController.getById(req, res);
        let find = false;

        if (!restaurant) {
            return res.status(404).json({ error: "Restaurant Not Found" });
        }

        if (res.locals.user.role === "SA") {
            next();
            return;
        }

        res.locals.user.restaurants.forEach((rest) => {
            if (rest._id.toString() == req.params.id) {
                find = true;
            }
        })

        if (find == false) {
            res.send("Unauthorized Access")
            return;
        }

        next();

    } catch(err) {
        res.status(404).json({ error: err.message });
    }
}

module.exports = userLoadRestaurant;