/**
 * Neste ficheiro encontra-se todas as verificações de back-end para
 * a validação de um employee, usando tanto para criar um employee
 * como para editar um employee.
 */

const User = require('../models/userModel');

/**
 * Esta função verifica se o nome do utilizador não é undefined,
 * caso seja returna uma mensagem, caso contrário returna null.
 * 
 * @param {*} nameUser o nome fornecido pelo utilizador
 * @returns uma mensagem com o erro, ou null.
 */
async function validateName(nameUser) {
    if (!nameUser) {
        return "Name is required";
    }

    return null;
}

/**
 * Esta função começa por verificar se algum email foi fornecido,
 * caso não tenha sido então da return, com uma mensagem de erro,
 * caso contrário verifica na base de dados se já existe um utilizador com
 * o email fornecido.
 * 
 * @param {*} emailUser o email fornecido pelo utilizador
 * @param {*} userId id do utlizador, caso não seja fornecido será entao null
 * @returns uma mensagem de erro ou null
 */
async function validateEmail(emailUser, userId = null) {
    if (!emailUser) {
        return "Email is required";
    }

    const found = await User.find({ email: emailUser });

    if (found.length > 0 && (!userId || found[0]._id.toString() !== userId)) {
        return "Email " + emailUser + " already exists";
    }

    return null; 
}

/**
 * Verifica se o campo idade é undefined.
 * 
 * @param {*} ageUser idade do utilizador
 * @returns uma mensagem de erro ou null
 */
async function validateAge(ageUser) {
    if (!ageUser) {
        return "Age is required";
    }

    return null;
}

/**
 * Esta função começa por verificar se algum número foi fornecido,
 * caso não tenha sido então da return, com uma mensagem de erro,
 * caso contrário verifica na base de dados se já existe um utilizador com
 * o número fornecido.
 * 
 * @param {*} phoneUser o telefone fornecido pelo utilizador
 * @param {*} userId id do utlizador, caso não seja fornecido será entao null
 * @returns uma mensagem de erro ou null
 */
async function validatePhone(phoneUser, userId = null) {
    if (!phoneUser) {
        return "Phone number is required";
    }

    const found = await User.find({ phoneNumber: phoneUser });


    if (found.length > 0 && (!userId || found[0].id !== userId)) {
        return "Phone number already exists";
    }

    return null;
}

/**
 * Verifica se o endereço é undefined.
 * 
 * @param {*} addressUser endereço fornecido pelo utilizador
 * @returns uma mensagem de erro ou null
 */
async function validateAddress(addressUser) {
    if (!addressUser) {
        return "Address is required";
    }

    return null;
}

/**
 * Verifica se a password não foi fornecida
 * 
 * @param {*} passwordUser password do utilizador
 * @returns uma mensagem de erro ou null
 */
async function validatePassWord(passwordUser) {
    if (!passwordUser) {
        return "Password is required";
    }

    return null;
}

/**
 * Esta função chama todas as funções anteriores, verificando
 * quais possam ter dado alguma mensagem de erro, caso algum erro tenha 
 * sido encontrado então será adicionado ao array de erros, e acaba então
 * por dar return aos erros.
 * 
 * @param {*} data toda a informação do utilizador
 * @param {*} withPassword caso seja para verificar também a password
 * @param {*} userId id do utlizador, caso não seja fornecido será entao null
 * @returns os erros ou um array vazio
 */
async function validateUserData(data, withPassword, userId = null) {
    const erros = [];

    const nameError = await validateName(data.name);
    const emailError = await validateEmail(data.email, userId);
    const ageError = await validateAge(data.age);
    const phoneError = await validatePhone(data.phoneNumber, userId);
    const addressError = await validateAddress(data.address);
    const passwordError = await validatePassWord(data.password);

    if (nameError) {
        erros.push({ field: "name", message: nameError });
    };

    if (emailError) {
        erros.push({ field: "email", message: emailError });
    }

    if (ageError) {
        erros.push({ field: "age", message: ageError });
    } 
 
    if (phoneError) {
        erros.push({ field: "phoneNumber", message: phoneError });
    }
    
    if (addressError) {
        erros.push({ field: "address", message: addressError });
    } 

    if (withPassword == true) {
        if (passwordError) {
            erros.push({ field: "password", message: passwordError });
        } 
    }
   
    return erros;
}

module.exports = {
    validateUserData
};
