const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const Restaurant = require("../models/restaurantModel");
const { loadUserData, loadRestaurantData } = require("../Middleware/restaurantMiddleware");
const userController = require("../Controllers/userController");
const resetPasswords = require("../models/password_reset")

router.use("/", loadUserData);
router.use("/manageUsers", loadRestaurantData);
router.use("/published", loadUserData);
router.use("/unpublished", loadUserData);

/**
 * Rota para a página inicial do utilizador.
 */
router.get("/", authController.verifyToken, async (req, res) => {
  if (!res.locals.user) {
    console.error("User data not found in res.locals after middleware.");
    return res.redirect("/auth/login");
  }

  const restaurants = await Restaurant.find({
    _id: { $in: res.locals.user.restaurants },
  });

  if (res.locals.user.role === "SA") {
    const resetUsers = await resetPasswords.find({});    

    return res.render("sa/saPage", {
      userId: res.locals.user.id,
      name: res.locals.user.name,
      success: req.query.success,
      error: req.query.error,
      resetUsers: resetUsers
    });
  }

  res.render("landingPage", {
    name: res.locals.user.name,
    id: res.locals.user.id,
    restaurants: restaurants,
    success: req.query.success,
    error: req.query.error,
  });
});

/**
 * Post para a página inicial do utilizador
 */
router.post("/", authController.verifyToken, async (req, res) => {
  if (!res.locals.user) {
    console.error("User data not found in res.locals for POST request.");
    return res.redirect("/auth/login");
  }

  const token = req.cookies["auth-token"];
  const decoded = jwt.verify(token, config.secret);
  const userId = decoded.id;
  const userName = await User.findById(userId);
  const restaurants = await Restaurant.find({
    _id: { $in: userName.restaurants },
  });

  res.render("landingPage", {
    name: res.locals.user.name,
    id: res.locals.user.id,
    restaurants: restaurants,
  });
});

/**
 * Rota para a página de restaurantes não publicados.
 */
router.get(
  "/unpublished",
  authController.verifyToken,
  authController.verifySA,
  async (req, res) => {
    const unpublishedRestaurants = await Restaurant.find({ status: "pendent" });

    res.render("sa/unpublishedRestaurants", {
      userId: res.locals.user.id,
      name: res.locals.user.name,
      unpublishedRestaurants: unpublishedRestaurants,
      success: req.query.success,
      error: req.query.error,
    });
  }
);

/**
 * Rota para negar a publicação de um restaurante.
 */
router.get(
  "/unpublished/:id/denied",
  authController.verifyToken,
  authController.verifySA,
  async (req, res) => {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: "false" }
    );
    res.redirect("/home/unpublished");
  }
);

/**
 * Rota para aceitar a publicação de um restaurante.
 */
router.get(
  "/unpublished/:id/accept",
  authController.verifyToken,
  authController.verifySA,
  async (req, res) => {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: "true" }
    );
    res.redirect("/home/unpublished");
  }
);

/**
 * Rota para a página de restaurantes publicados.
 */
router.get(
  "/published",
  authController.verifyToken,
  authController.verifySA,
  async (req, res) => {
    const publishedRestaurants = await Restaurant.find({ status: "true" });

    res.render("sa/publishedRestaurants", {
      userId: res.locals.user.id,
      name: res.locals.user.name,
      publishedRestaurants: publishedRestaurants,
      success: req.query.success,
      error: req.query.error,
    });
  }
);

/**
 * Rota para adicionar um novo utilizador.
 */
router.get(
  "/addUser",
  authController.verifyToken,
  authController.verifySA,
  async (req, res) => {
    const publishedRestaurants = await Restaurant.find({ status: "true" });

    res.render("sa/createUser", {
      userId: res.locals.user.id,
      name: res.locals.user.name,
      publishedRestaurants: publishedRestaurants,
      success: req.query.success,
      error: req.query.error,
    });
  }
);

/**
 * Post para adicionar um novo utilizador.
 */
router.post(
  "/addUser",
  authController.verifyToken,
  authController.verifySA,
  (req, res) => {
    try {
      const { name, email, phoneNumber, age, role, password, address } =
        req.body;
      const restaurants = req.body.restaurantListNames;

      const data = {
        name,
        email,
        phoneNumber,
        age,
        role,
        password,
        address,
        restaurants,
      };

      userController.addUser(data, res);
    } catch (err) {
      res.status(500).send("Error creating user");
    }
  }
);

/**
 * Rota para editar utilizadores.
 */
router.get(
  "/manageUsers",
  authController.verifyToken,
  authController.verifySA,
  userController.listAllUsers
);

/**
 * Rota para editar um utilizador específico.
 */
router.get(
  "/manageUsers/edit/:id",
  authController.verifyToken,
  authController.verifySA,
  userController.editUserById
);

/**
 * Post para editar um utilizador específico.
 */
router.post(
  "/manageUsers/edit/:id",
  authController.verifyToken,
  authController.verifySA,
  userController.editUserSa
);

/**
 * Rota para editar a password de um utilizador específico.
 */
router.post(
  "/manageUsers/edit/:id/editPassword",
  authController.verifyToken,
  authController.verifySA,
  userController.editUserPassword
);

/**
 * Post para editar a password de um utilizador específico.
 */
router.post(
  "/manageUsers/delete",
  authController.verifyToken,
  authController.verifySA,
  userController.removeUsers
);

module.exports = router;
