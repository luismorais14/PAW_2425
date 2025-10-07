/**
 * Controller para gerir a autenticação
 */
const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const config = require("../jwt_secret/config");
const fetch = require("node-fetch");
const authController = {};

/**
 * Função para fazer o login do utilizador
 * @param {Object} req
 * @param {Object} res
 * @returns {void}
 */
authController.login = async (req, res) => {
  try {
    const inputEmail = req.body.email;

    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(inputEmail)) {
      return res.render("loginRegisto/loginPage", {
        errorMessage: "Incorrect email or password.",
      });
    }

    const user = await User.findOne({ email: inputEmail });

    if (!user) {
      return res.render("loginRegisto/loginPage", {
        errorMessage: "Incorrect email or password.",
      });
    }

    const passwordIsValid = bcrypt.compareSync(
      req.body.password,
      user.password
    );

    if (!passwordIsValid) {
      return res.render("loginRegisto/loginPage", {
        errorMessage: "Incorrect email or password.",
      });
    }

    if (user.isFirstLogin && user.role !== "SA") {
      return res.render("loginRegisto/resetPasswordForm", {
        userId: user._id,
        error: null,
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, config.secret, {
      expiresIn: 86400, // 24 horas
    });

    res.cookie("auth-token", token, { maxAge: 86400000, httpOnly: true }); // 24h

    res.redirect("/home");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error on the server.");
  }
};

/**
 * Função para fazer o registo do utilizador
 * @param {Object} req
 * @param {Object} res
 * @returns {void}
 */
authController.register = async (req, res) => {
  try {
    const email = req.body.email;
    const recaptchaToken = req.body["g-recaptcha-response"];

    const emailExists = await User.findOne({ email: email });
    if (emailExists) {
      return res.render("loginRegisto/registerPage", {
        errorMessage: "This email already exists.",
      });
    }

    if (!recaptchaToken) {
      return res.status(400).render("loginRegisto/registerPage", {
        errorMessage: null,
        captchaError: "Please complete the reCAPTCHA.",
      });
    }

    const verificationURL = `https://www.google.com/recaptcha/api/siteverify`;
    const verificationData = new URLSearchParams({
      secret: "6Lcq-R0rAAAAALfqfOd09LZ5loHlveeeqtrNaA6N",
      response: recaptchaToken,
      remoteip: req.ip,
    }).toString();
    const fetchResponse = await fetch(verificationURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: verificationData,
    });

    if (!fetchResponse.ok) {
      console.error(
        `reCAPTCHA verification request failed with status: ${fetchResponse.status}`
      );
      throw new Error(
        `reCAPTCHA verification request failed: ${fetchResponse.statusText}`
      );
    }

    const googleResponseData = await fetchResponse.json();
    const { success } = googleResponseData;

    if (!success) {
      return res.status(400).render("loginRegisto/registerPage", {
        errorMessage: null,
        captchaError: "reCAPTCHA verification failed. Please try again.",
      });
    }

    const hashedPassword = bcrypt.hashSync(req.body.password, 8);

    var user = null;

    if ((await User.find({})).length === 0) {
      user = await User.create({
        name: req.body.name,
        email: email,
        password: hashedPassword,
        age: req.body.age || null,
        phoneNumber: req.body.phoneNumber || null,
        role: "SA",
      });
    } else {
      user = await User.create({
        name: req.body.name,
        email: email,
        password: hashedPassword,
        age: req.body.age || null,
        phoneNumber: req.body.phoneNumber || null,
        role: "Admin",
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, config.secret, {
      expiresIn: 86400,
    });

    res.render("loginRegisto/loginPage", { token });
  } catch (err) {
    console.error(err);
    return res.redirect("/auth/register");
  }
};

/**
 * Função para verificar se o token é válido
 * @param {Object} req
 * @param {Object} res
 * @param {*} next
 * @returns {void}
 */
authController.verifyToken = (req, res, next) => {
  const token = req.cookies["auth-token"];
  if (!token) {
    return res.redirect("/auth/login");
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      console.error(err);
      return res.status(401).send("Invalid token");
    }

    req.id = decoded.id;
    req.role = decoded.role;
    next();
  });
};

authController.verifyApiToken = (req, res, next) => {
  const token = req.headers["x-access-token"];
  console.log("Token:", token);

  if (!token) {
    return res.status(401).json("Token does not exist");
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      console.error(err);
      return res.status(401).json("Invalid token");
    }

    req.userId = decoded.id;
    req.role = decoded.role;
    next();
  });
};

/**
 * Função para verificar se o utilizador é um administrador ou superadministrador
 * @param {Object} req
 * @param {Object} res
 * @param {*} next
 * @returns {void}
 */
authController.verifyAdmin = (req, res, next) => {
  console.log(req.role);
  if (req.role === "Admin" || req.role === "SA") {
    next();
  } else {
    return res.render("errors/accessDenied", {
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
    });
  }
};

/**
 * Funcão para verificar se o utilizador é um superadministrador
 * @param {Object} req
 * @param {Object} res
 * @param {*} next
 * @returns {void}
 */
authController.verifySA = (req, res, next) => {
  if (req.role === "SA") {
    next();
  } else {
    return res.render("errors/accessDenied", {
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
    });
  }
};

module.exports = authController;
