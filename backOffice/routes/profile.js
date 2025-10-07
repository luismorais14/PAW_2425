const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const User = require("../models/userModel");
const { loadUserData } = require("../Middleware/restaurantMiddleware");
const bcrypt = require("bcryptjs");

router.use("/:id", authController.verifyToken, loadUserData);

/**
 * Rota para a página de perfil do utilizador.
 */
router.get(
  "/:id",
  authController.verifyToken,
  loadUserData,
  async (req, res) => {
    res.render("usersEJS/pfpage", {
      id: req.params.id,
      name: res.locals.user.name,
      email: res.locals.user.email,
      phone: res.locals.user.phoneNumber,
    });
  }
);

/**
 * Post para a submissão de password.
 */
router.post("/:id/submitPw", authController.verifyToken, async (req, res) => {
  try {
    const { currentPw, newPW, repeatPw } = req.body;

    const id = req.params.id;

    const user = await User.findById(id);

    if (newPW !== repeatPw) {
      return res.render("usersEJS/pfpage", {
        id: req.params.id,
        name: res.locals.user.name,
        email: res.locals.user.email,
        phone: res.locals.user.phoneNumber,
        errorMessage: "New passwords don't match",
      });
    }

    const isPasswordValid = bcrypt.compareSync(currentPw, user.password);
    if (!isPasswordValid) {
      return res.render("usersEJS/pfpage", {
        id: req.params.id,
        name: res.locals.user.name,
        email: res.locals.user.email,
        phone: res.locals.user.phoneNumber,
        errorMessage: "Current password is incorrect",
      });
    }

    const hashedPassword = bcrypt.hashSync(newPW, 8);

    await User.findByIdAndUpdate(id, { password: hashedPassword });

    return res.render("usersEJS/pfpage", {
      id: req.params.id,
      name: res.locals.user.name,
      email: res.locals.user.email,
      phone: res.locals.user.phoneNumber,
      successMessage: "Password updated successfully",
    });
  } catch (err) {
    res.status(500).render("usersEJS/pfpage", {
      id: req.params.id,
      name: res.locals.user.name || "",
      email: res.locals.user.email || "",
      phone: res.locals.user.phoneNumber || "",
      errorMessage: "Error updating password"
    });
  }
});

/**
 * Post para a submissão de email e telefone.
 */
router.post(
  "/:id",
  authController.verifyToken,
  loadUserData,
  async (req, res) => {
    try {
      const id = req.params.id;
      const { email, phone } = req.body;

      await User.findByIdAndUpdate(id, {
        email: email,
        phoneNumber: phone,
      });

      res.redirect("/home");
    } catch (err) {
      res.status(500).send("Error editing user");
    }
  }
);


module.exports = router;
