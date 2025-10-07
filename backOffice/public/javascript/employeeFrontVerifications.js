/**
 * Esta função é responsável por validar os campos do formulário
 * antes de permitir o seu envio, evitando assim que os dados sejam 
 * enviados logo para o servidor, verifica o nome do utilizador, o telefone,
 * a idade, o email, o endereço e a password.
 */
document.querySelector("form").addEventListener("submit", function (e) {
    let isValid = true;

    document.querySelectorAll(".is-invalid").forEach(object => {
        object.classList.remove("is-invalid");
    });

    document.querySelectorAll(".invalid-feedback").forEach(object => {
        object.remove();
    });
    
    const nameUser = document.getElementById("name");
    const phoneNumber = document.getElementById("phoneNumber");
    const age = document.getElementById("age");
    const email = document.getElementById("email");
    const address = document.getElementById("address");
    const password = document.getElementById("password");
    const validationCustom04 = document.getElementById("validationCustom04");

    if (nameUser.value.trim() === "" || nameUser.value.trim().length < 1) {
        isValid = false;
        nameUser.classList.add('is-invalid');
        nameUser.insertAdjacentHTML('afterend', '<div class="invalid-feedback">Name is required!</div>');
    }

    if (phoneNumber.value.trim() === "") {
        isValid = false;
        phoneNumber.classList.add("is-invalid");
        phoneNumber.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Number is required!</div>');
    }

    if (age.value.trim() === "") {
        isValid = false;
        age.classList.add("is-invalid");
        age.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Age is required!</div>');
    }

    if (address.value.trim() === "") {
        isValid = false;
        address.classList.add("is-invalid");
        address.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Address is required!</div>');
    }

    if (email.value.trim() === "") {
        isValid = false;
        email.classList.add("is-invalid");
        email.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Email is required!</div>');
    }

    if (password.value.trim() === "") {
        isValid = false;
        password.classList.add("is-invalid");
        password.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Password is required!</div>');
    }

    const patternEmail = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;

    if (email.value !== "") {
        if (!patternEmail.test(email.value)) {
            isValid = false;
            email.classList.add("is-invalid");
            email.insertAdjacentHTML("afterend", '<div class="invalid-feedback">The email pattern should be like test@xpt.xpt!</div>');
        }
    }

    const patterNumber = /^\+[1-9]\d{1,14}$/;

    if (phoneNumber.value !== "") {
        if (!patterNumber.test(phoneNumber.value)) {
            isValid = false;
            phoneNumber.classList.add("is-invalid");
            phoneNumber.insertAdjacentHTML("afterend", '<div class="invalid-feedback">The email pattern should be like +351910000000!</div>');
        }
    }

    if (validationCustom04 != undefined) {
        if (validationCustom04.value.trim() === "") {
            isValid = false;
            validationCustom04.classList.add("is-invalid");
            validationCustom04.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Password is required!</div>');
        }
    }
    
    if (!isValid) {
        e.preventDefault(); 
    }
});