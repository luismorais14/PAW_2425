const express = require("express");
const router = express.Router();
const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../jwt_secret/config");

/**
 * Rota para definir a password do utilizador
 */
router.get("/", async (req, res) => {
  if (req.cookies["auth-token"]) {
    res.redirect("/home");
  }
  res.render("loginRegisto/resetPasswordForm", { error: null });
});

/**
 * Post para definir a password do utilizador
 */
router.post("/", async (req, res) => {
  const { userId, newPassword, repeatPassword } = req.body;

  if (!newPassword || !repeatPassword) {
    return res.status(400).render("loginRegisto/resetPasswordForm", {
      error: "All fields are required.",
    });
  }

  if (newPassword !== repeatPassword) {
    return res.status(400).render("loginRegisto/resetPasswordForm", {
      error: "Passwords do not match.",
    });
  }

  console.log("passou aqui 1");
  

  try {
    const user = await User.findById(userId)

    const hashedPassword = bcrypt.hashSync(newPassword, 8);


    console.log("passou aqui 2");

    await User.updateOne(
      { _id: userId },
      { $set: { password: hashedPassword, isFirstLogin: false } }
    );

    console.log("passou aqui 3");

    const token = jwt.sign({ id: user._id, role: user.role }, config.secret, {
      expiresIn: 86400, // 24 horas
    });

    console.log("passou aqui 4");


    res.cookie("auth-token", token, { maxAge: 86400000, httpOnly: true }); // 24h


    res.render("errors/message", {
      title: "Success",
      message: "Your password has been set successfully. You can now log in.",
    });
  } catch (err) {
    console.log(err);
  }
});

module.exports = router;
