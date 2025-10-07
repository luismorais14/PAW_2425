const express = require("express");
const router = express.Router();

const cartController = require("../Controllers/cartController");
const apiController = require("../Controllers/apiController");
const reviewController = require("../Controllers/reviewController");
const orderController = require("../Controllers/orderController");
const spoonController = require("../Controllers/spoon");
const authController = require("../Controllers/authController");
const upload = require("../Middleware/upload");
const imageHandler = require("../Middleware/imageHandler");

router.get("/restaurant/:id", apiController.getRestaurant);
router.get("/restaurant/:id/meal/:idMeal", apiController.getMeal);

router.post("/login", apiController.login);
router.post("/register", apiController.register);

router.post("/addToCart", cartController.addMealToCart);
router.post("/deleteItem", cartController.removeMeal);
router.get("/listCart/:id", cartController.listCartMeals);
router.post("/removeCart/:id", cartController.deleteCart);

router.get("/restaurant/:id/meal/:idMeal", cartController.loadMealPage);

router.get("/orderCreate", orderController.apiCreateOrder);

router.get(
  "/restaurant/:restaurantId/reviewsPreview",
  reviewController.getPreviewReviewInRestaurant
);
router.get(
  "/restaurant/:restaurantId/reviews",
  reviewController.getReviewsByRestaurantId
);
router.post(
  "/createReview",
  authController.verifyApiToken,
  upload.array("images[]"),
  imageHandler,
  reviewController.createReview
);
router.get(
  "/restaurant/:restaurantId/reviews/:userId",
  authController.verifyApiToken,
  reviewController.getReviewsByUserIdAndRestaurantId
);
router.get("/getRestaurants", apiController.getRestaurants);
router.post(
  "/deleteUser",
  authController.verifyApiToken,
  apiController.deleteUser
);
router.get("/getUser", authController.verifyApiToken, apiController.getUser);
router.get(
  "/canUserMakeReview/:restaurantId",
  reviewController.canUserMakeReview
);
router.get(
  "/user/orders",
  authController.verifyApiToken,
  orderController.ApiGetOrdersUser
);
router.get("/ingredientsInformation", spoonController.getIngredientInformation);
router.get("/ingredients", spoonController.getIngredientsBySearch);
router.post(
  "/finishOrder",
  authController.verifyApiToken,
  orderController.apiFinishOrder
);

router.get("/ingredients", spoonController.getIngredientsBySearch);
router.post("/order/:id", authController.verifyApiToken, orderController.ApiUpdateState);
router.get("/order/:id", authController.verifyApiToken, orderController.ApiGetOrderById);

router.get(
  "/restaurantsOrderedByUser",
  authController.verifyApiToken,
  orderController.ApiGetRestaurantsOrderedByUser
);

router.post(
  "/resetPassword",
  authController.verifyApiToken,
  apiController.resetPassword
);

router.post(
  "/updateUser",
  authController.verifyApiToken,
  apiController.updateUser
);

module.exports = router;
