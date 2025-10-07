const express = require("express");
const router = express.Router();
const User = require("../models/userModel");
const recoverPassword = require("../models/password_reset");

/**
 * Rota para a página de recuperação de palavra-passe.
 */
router.get("/", (req, res) => {
  res.render("loginRegisto/recoverPassword", { emailSent: false });
});

/**
 * Post para a recuperação de palavra-passe.
 */
router.post("/", async (req, res) => {
  const userEmail = req.body.email;
  if (!userEmail) {
    return res.status(400).render("loginRegisto/recoverPassword", {
      emailSent: false,
      error: "Email is required.",
    });
  }

  const user = await User.findOne({ email: userEmail });

  if (!user) {
    console.log(
      `Password reset requested for non-existent email: ${userEmail}`
    );
    return res.render("loginRegisto/recoverPassword", { emailSent: false });
  }

  await recoverPassword.create({
    userId: user._id,
    email: userEmail,
  });

  res.render("loginRegisto/recoverPassword", { emailSent: true });
});

module.exports = router;
