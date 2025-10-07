const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const jwt = require("jsonwebtoken");
const config = require("../jwt_secret/config");

/**
 * Rota para autenticação de utilizadores.
 */
router.get("/login", (req, res) => {
  const token = req.cookies["auth-token"];
  if (token) {
    try {
      jwt.verify(token, config.secret);
      return res.redirect("/home");
    } catch (err) {
      console.error("Invalid existing token:", err.message);
      res.clearCookie("auth-token");
    }
  }

    res.render("loginRegisto/loginPage");
  });
  
  /**
   * Rota para registo de utilizadores.
   */
  router.get("/register", (req, res) => {
    res.render("loginRegisto/registerPage");
  });

  /**
   * Rota para logout de utilizadores.
   * Limpa o cookie de autenticação e redireciona para a página de login.
   */
  router.get("/logout", (req, res) => {
    res.clearCookie("auth-token");

    res.redirect("/auth/login");
  })

  /**
   * Post para registo de utilizadores.
   */
router.post("/register", authController.register);

/**
 * Post para autenticação de utilizadores.
 */
router.post("/login", authController.login);

module.exports = router;
