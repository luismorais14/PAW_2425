const mongoose = require("mongoose");
const Review = require("../models/reviewModel");
const Restaurant = require("../models/restaurantModel");
const User = require("../models/userModel");
const Order = require("../models/orderModel");
const reviewController = {};

reviewController.createReview = async (req, res) => {
  console.log(req.body);
  try {
    const { restaurant, rating, comment, author, uploadedImages } = req.body;
    let userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: Log in." });
    }

    const order = await Order.find({ idUser: user, state: "delivered" });
    if (order.length == 0)
      return res
        .status(500)
        .json({ error: "User need at least 1 order complete to comment" });

    const newReview = new Review({
      restaurant,
      userId,
      rating,
      comment,
      author,
      images: uploadedImages,
    });

    await newReview.save();
    res.json(newReview);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.getReviewsByRestaurantId = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const reviews = await Review.find({ restaurant: restaurantId });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.getReviewsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const reviews = await User.find({ userId });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.getReviewsByUserIdAndRestaurantId = async (req, res) => {
  try {
    const { restaurantId, userId } = req.params;
    if (userId !== req.userID) {
      return res
        .status(403)
        .json({ error: "You are not authorized to view this user's reviews." });
    }
    const reviews = await Review.find({ restaurantId, userId });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      { rating, comment },
      { new: true }
    );
    res.json(updatedReview);
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    await Review.findByIdAndDelete(reviewId);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Internal server error!" });
  }
};

reviewController.getPreviewReviewInRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { position } = req.query;
    let reviews = await Review.find({ restaurant: restaurantId })
      .skip(parseInt(position) || 0)
      .limit(6)
      .sort({ date: -1 });

    const hasMore = reviews.length > 5;
    const results = hasMore ? reviews.slice(0, 5) : reviews;
    res.json({ Reviews: results, hasMore });
  } catch (error) {
    res.status(500).json({ error: "Error in getPreviewReviewInRestaurant" });
  }
};

reviewController.canUserMakeReview = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    let userId = req.userId;
    if (!userId) {
      return res
        .status(401)
        .json({ error: "Unauthorized: User ID is required." });
    }
    const orders = await Order.find({ idUser: userId, state: "delivered" });
    const hasOrdered = orders.some(
      (order) => order.idRestaurant.toString() === restaurantId
    );

    res.json({ canReview: hasOrdered });
  } catch (error) {
    console.error("Error in canUserMakeReview:", error);
    res.status(500).json({ error: "Internal server error!" });
  }
};
module.exports = reviewController;
