const createError = require("http-errors");
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger/swagger.json')


const authRouter = require("./routes/auth");
const landingPageRouter = require("./routes/home");
const profileRouter = require("./routes/profile");
const restaurantRouter = require("./routes/restaurantRoutes");
const apiRoutes = require("./routes/api");

const recoverPasswordRouter = require("./routes/recoverPassword");
const resetPasswordRouter = require("./routes/setPassword");
const app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(cors());

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(cors());

app.use(
  "/images",
  express.static(path.join(__dirname, "backOffice/public/images"))
);

app.use("/auth", authRouter);
app.use("/home", landingPageRouter);
app.use("/profile", profileRouter);
app.use("/restaurant", restaurantRouter);
app.use("/recoverPassword", recoverPasswordRouter);
app.use("/setPassword", resetPasswordRouter);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use("/api", apiRoutes);
app.get("/", (req, res) => {
  res.redirect("/auth/login");
});

mongoose.Promise = global.Promise;

mongoose
  .connect(process.env.DB_CONNECTION_STRING)
  .then(() => {
    console.log("Connected");
  })
  .catch(() => {
    console.log("Error connecting to database");
  });

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
