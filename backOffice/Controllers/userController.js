const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const Restaurant = require("../models/restaurantModel");
const { validateUserData } = require("../scripts/employeeValidation");
const mailjet = require("node-mailjet").apiConnect(
  "b8ac1d9c67aeefb3d4fd762a61c2333d",
  "2ccbf48f6238e85ff58f83ba49ccadd8"
);

const password_reset = require("../models/password_reset");

const userController = {};

/**
 * Esta função tem como objetivo criar um novo utilizador, 
 * guardando o novo utilizador na base de dados, com os respetivos
 * dados, e envia um email, para o utilizador com a sua
 * password.
 * 
 * @param {*} data todos os dados do utilizador
 * @param {*} res objeto de resposta
 */
userController.addUser = async (data, res) => {
  const unencryptPassword = data.password;
  const hashedPassword = bcrypt.hashSync(data.password, 8);
  data.password = hashedPassword;

  const user = new User(data);

  await user.save({
    next: (value) => {
      console.log("Sucessfully created a user!");
    },
    error: (err) => {
      console.log("Error creating user");
    },
  });

  const request = mailjet.post("send", { version: "v3.1" }).request({
    Messages: [
      {
        From: {
          Email: "flazsoftware@gmail.com",
          Name: "FLAZ SOFTWARE",
        },
        To: [
          {
            Email: data.email,
            Name: data.name,
          },
        ],
        TemplateID: 6922764,
        TemplateLanguage: true,
        Subject: "Welcome to Flaz Software!",
        Variables: {
          name: data.name,
          email: data.email,
          password: unencryptPassword,
        },
      },
    ],
  });
  await request
    .then((result) => {
      console.log(JSON.stringify(result.body, null, 2));
    })
    .catch((err) => {
      console.log(err.StatusCode + " " + err.ErrorCode);
    });

  res.redirect(`/home/addUser`);
};

/**
 * Esta função tem como objetivo criar um novo utilizador, 
 * guardando o novo utilizador na base de dados, com os respetivos
 * dados, e envia um email, para o utilizador com a sua
 * password.
 * 
 * @param {*} data todos os dados do utilizador
 * @param {*} res objeto de resposta
 */
userController.addEmployee = async (req, res) => {
  try {
    console.log("entrei");
    const { name, email, phoneNumber, age, password, address} = req.body;

    const role = "Employee";

    const data = { name, email, phoneNumber, age, role, password,  address};

    console.log(data);

    const erros = await validateUserData(data, (withPassword = true));

    if (erros.length > 0) {
      return res.status(400).render("usersEJS/createUser", {
        erros,
        name: res.locals.restaurant.name,
        id: res.locals.restaurant.id,
        userId: res.locals.user.id,
      });
    }

    const unencryptPassword = data.password;
    const hashedPassword = bcrypt.hashSync(data.password, 8);
    data.password = hashedPassword;
    data.restaurants = [res.locals.restaurant.id];

    const user = new User(data);

    console.log("depois de criar");

    user.save({
      next: (value) => {
        console.log("Sucessfully created a user!");
      },
      error: (err) => {
        console.log("Error creating user");
      },
    });

    const request = mailjet.post("send", { version: "v3.1" }).request({
      Messages: [
        {
          From: {
            Email: "flazsoftware@gmail.com",
            Name: "FLAZ SOFTWARE",
          },
          To: [
            {
              Email: data.email,
              Name: data.name,
            },
          ],
          TemplateID: 6922764,
          TemplateLanguage: true,
          Subject: "Welcome to Flaz Software!",
          Variables: {
            name: data.name,
            email: data.email,
            password: unencryptPassword,
          },
        },
      ],
    });
    await request
      .then((result) => {
        console.log(JSON.stringify(result.body, null, 2));
      })
      .catch((err) => {
        console.log(err.StatusCode + " " + err.ErrorCode);
      });

    res.redirect(`/restaurant/${res.locals.restaurant.id}/createEmployee`);
  } catch (err) {
    res.status(500).send("Error creating employee");
  }
};

/**
 * Esta função mostra dos os utilizadores, que não
 * sejam super admin.
 * 
 * @param {*} req objeto de requisição
 * @param {*} res objeto de resposta
 */
userController.listAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "SA" } }).populate(
      "restaurants",
      "name"
    );
    res.render("sa/manageUsers", { users: users, userId: res.locals.user.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Esta função apresenta todos os funcionários pertencentes
 * a um respetivo restaurante.
 * 
 * @param {*} req objeto de requisição
 * @param {*} res objeto de resposta
 */
userController.listEmployees = async (req, res) => {
  try {
    const users = await User.find({
      role: "Employee",
      restaurants: res.locals.restaurant.id,
    });

    res.render("usersEJS/listEmployee", {
      users: users,
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Esta função remove todos os utilizadores com base nos ids 
 * fornecidos, se os utilizadores forem to tipo "admin", os
 * restaurantes associados também serão removidos.
 * 
 * @param {*} req ids dos utilizadores
 * @param {*} res objeto de resposta
 * @returns uma mensagem de erro caso não existe nenhum id, uma uma mensagem de sucesso
 */
userController.removeUsers = async (req, res) => {
  try {
    const { ids } = req.body;

    if (ids.length === 0) {
      return res.status(400).json({ message: "No user was selected!" });
    }

    const users = await User.find({ _id: { $in: ids } });
    const adminUsers = users.filter((user) => user.role === "Admin");

    if (adminUsers.length > 0) {
      for (const admin of adminUsers) {
        await Restaurant.deleteMany({ _id: { $in: admin.restaurants } });
      }

      await User.deleteMany({ _id: { $in: adminUsers.map((u) => u._id) } });

      return res.json({ message: "Users deleted!" });
    }

    await Restaurant.updateMany(
      { employees: { $in: ids } },
      { $pull: { employees: { $in: ids } } }
    );
    await User.deleteMany({ _id: { $in: ids } });

    res.json({ message: "Users deleted!" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting." });
  }
};

/**
 * Esta função encontra um utilizador através do 
 * seu id.
 * 
 * @param {*} req id do utilizador
 * @param {*} res objeto de resposta
 */
userController.editUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    res.render("sa/editUser", {
      user,
      user: user,
      userId: res.locals.user.id,
    });
  } catch (err) {
    res.status(500).send("Error finding user by ID");
  }
};

/**
 * Esta função encontra um utilizador pelo id passando o utilizador para
 * o rendes, passa também o utilizador atual do programa, visto que um admin
 * pode criar um employee, então a dois tipos de utilizador, o utilizador a ser criado
 * e o "main user" que seria o admin.
 * 
 * @param {*} req id do utilizador
 * @param {*} res objeto de resposta
 */
userController.getById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    const mainUser = res.locals.user;

    res.render("usersEJS/manageIndividualUser", {
      user,
      mainUser,
      name: res.locals.restaurant.name,
      id: res.locals.restaurant.id,
      userId: res.locals.user.id,
    });
  } catch (err) {
    console.log(err);

    res.status(500).send("Error finding user by ID");
  }
};

/**
 * Esta função atualiza a password de um utilizador através
 * do endereço fornecido, verificando primeiramente se o utilizador
 * existe, de seguida compara a password fornecida pelo utiliador
 * e a password atual, caso não correspondam então será enviado um erro,
 * caso contrário a nova password será encriptada e atualizada.
 * 
 * @param {*} req id do utilizador
 * @param {*} res objeto de resposta
 * @returns algum tipo de erro.
 */
userController.editUserPassword = async (req, res) => {
  try {
    const { newPW, repeatPw } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      console.log("User not found!");
      return;
    }

    if (newPW !== repeatPw) {
      return res.redirect(
        `/home/manageUsers/edit/${req.params.id}?error=Passwords+do+not+match`
      );
    }

    const hashedPassword = bcrypt.hashSync(newPW, 8);

    await User.findByIdAndUpdate(req.params.id, {
      isFirstLogin: "true",
      password: hashedPassword,
    });

    await password_reset.findOneAndDelete({ userId: req.params.id });

    return res.redirect(
      `/home/manageUsers/edit/${req.params.id}?success=Password+updated+successfully`
    );
  } catch (err) {
    return res.redirect(
      `/home/manageUsers/edit/${req.params.id}?error=Error+updating+password`
    );
  }
};

/**
 * Está função encontra o user pelo o id, e faz as 
 * devidas alterações, caso haja algum erro em algum campo
 * o formulário não será enviado, sendo os erros encontrados
 * enviados para o utilizador, caso contrário o utilizador
 * é modificado e guardado na base de dados.
 * 
 * @param {*} req dados do utilizador
 * @param {*} res objeto de resposta
 * @returns se o utilizador não for encontrado
 */
userController.editUserSa = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      console.log("User not found!");
      return;
    }

    const userId = user.id;

    const data = {
      name: req.body.name,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
      address: req.body.address,
      age: req.body.age,
      role: req.body.role,
    };

    const erros = await validateUserData(data, false, userId);

    console.log(erros);

    if (erros.length > 0) {
      return res.status(400).render("sa/manageUsers", {
        erros,
        users: user,
        userId: res.locals.user.id,
      });
    }

    const FinalUser = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!FinalUser) {
      return res.status(404).send({ message: "User not found!" });
    }

    res.redirect(`/home/manageUsers`);
  } catch (err) {
    console.log(err);

    res.status(500).send("Error finding user");
  }
};

/**
 * Está função encontra o user pelo o id, e faz as 
 * devidas alterações, caso haja algum erro em algum campo
 * o formulário não será enviado, sendo os erros encontrados
 * enviados para o utilizador, caso contrário o utilizador
 * é modificado e guardado na base de dados.
 * 
 * @param {*} req dados do utilizador
 * @param {*} res objeto de resposta
 * @returns se o utilizador não for encontrado
 */
userController.editUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      console.log("User not found!");
      return;
    }

    const userId = user.id;

    const data = {
      name: req.body.name,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
      address: req.body.address,
      age: req.body.age,
    };

    const erros = await validateUserData(data, false, userId);

    if (erros.length > 0) {
      return res.status(400).render("usersEJS/manageIndividualUser", {
        erros,
        user,
        name: res.locals.restaurant.name,
        id: res.locals.restaurant.id,
        userId: res.locals.user.id,
      });
    }

    const FinalUser = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!FinalUser) {
      return res.status(404).send({ message: "User not found!" });
    }

    res.redirect(`/restaurant/${res.locals.restaurant.id}/manageEmployee`);
  } catch (err) {
    res.status(500).send("Error finding user");
  }
};

//api--------------------------------------

userController.ApiGetUser = async (req, res) => {
  try {
    const { userId } = req.params

    if (userId !== req.userId) {
      return res.status(403).json({ Error: "You are not authorized to view this user's information." });
    }

    if (!userId) {
      res.status(404).json({ Error: "No ID" })
    }

    const user = await User.findById(userId)

    res.json(user)
  } catch (err) {
    res.status(500).json({ Error: "Error" })
  }
}

module.exports = userController;
