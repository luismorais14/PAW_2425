const form = document.getElementById("myForm");
const finalPrice = document.getElementById("total");

/**
 * Esta funcao calcula o preço total com base nas seleções
 * feitas no formulário, o valor total é então atualizado
 * na página.
 * 
 * @returns o valor total da order
 */
function totalPrice() {
    let total = 0;
    const rows = document.querySelectorAll("tbody tr");

    rows.forEach(row => {
        const checkbox = row.querySelector(".row-checkbox");
        const notUseMultiply = row.querySelector(".notUseMultiplyFlag").value;

        if (checkbox.checked) {
            const price = Number(row.children[4].innerText.replace(" €", ""));
            let amount = row.querySelector("input[type='number']").value;

            if (notUseMultiply === "on") {
                total += price * amount;
            } else {
                const costFullDose = Number(price * checkbox.dataset.multiply);

                while (amount > 0) {
                    if (amount >= 1) {
                        total += costFullDose;
                        amount -= 1;
                    } else {
                        total += price;
                        amount = 0;
                    }
                }
            }
        }
    });

    finalPrice.innerText = `Total Price is: ${Number(total).toFixed(2)} €`;
    return total;
}

/**
 * Esta função tem como objetivo fazer todas as verificações
 * front end, do preenchimento das orders, evitando assim
 * que sejam feito algum pedido ao servidor, antes de todos os campos
 * estarem devidamente preenchidos.
 */
form.addEventListener("submit", function (event) {
    event.preventDefault();

    let isValid = true;

    document.querySelectorAll(".is-invalid").forEach(object => {
        object.classList.remove("is-invalid");
    });

    document.querySelectorAll(".invalid-feedback").forEach(object => {
        object.remove();
    });

    const firstName = document.getElementById("customerFirstName");
    const lastName = document.getElementById("customerLastName");
    const email = document.getElementById("customerEmail");
    const phone = document.getElementById("customerPhone");

    if (firstName.value.trim().length == 1) {
        isValid = false;
        firstName.classList.add('is-invalid');
        firstName.insertAdjacentHTML('afterend', '<div class="invalid-feedback">The name must have more than one character.</div>');
    }

    if (firstName.value.trim() === "") {
        isValid = false;
        firstName.classList.add('is-invalid');
        firstName.insertAdjacentHTML('afterend', '<div class="invalid-feedback">First name is required.</div>');
    }

    if (lastName.value.trim().length == 1) {
        isValid = false;
        lastName.classList.add('is-invalid');
        lastName.insertAdjacentHTML('afterend', '<div class="invalid-feedback">The last name must have more than one character.</div>');
    }

    if (lastName.value.trim() === "") {
        isValid = false;
        lastName.classList.add("is-invalid");
        lastName.insertAdjacentHTML("afterend", '<div class="invalid-feedback">Last name is required.</div>');
    }

    const patternEmail = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;

    if (email.value !== "") {
        if (!patternEmail.test(email.value)) {
            isValid = false;
            email.classList.add("is-invalid");
            email.insertAdjacentHTML("afterend", '<div class="invalid-feedback">The email pattern should be like test@xpt.xpt</div>');
        }
    }

    const patterPhone = /^\+[1-9]\d{1,14}$/;

    if (phone.value !== "") {
        if (!patterPhone.test(phone.value)) {
            isValid = false;
            phone.classList.add("is-invalid");
            phone.insertAdjacentHTML("afterend", '<div class="invalid-feedback">The email pattern should be like +351910000000</div>');
        }
    }

    if (!isValid) {
        return;
    }

    const mealsData = [];
    const rows = document.querySelectorAll("tbody tr");

    rows.forEach(row => {
        const checkbox = row.querySelector(".row-checkbox");

        if (checkbox.checked) {
            const mealId = checkbox.value;
            const name = row.children[1].innerText;
            const amount = row.querySelector("input[type='number']").value;
            const price = row.children[4].innerText.replace(" €", "");
            const notUseMultiply = checkbox.dataset.notusemultiply;

            const meal = { name, mealId, amount, price, multiply: checkbox.dataset.multiply, notUseMultiply};

            mealsData.push(meal);
        }
    });

    const mealErrorDiv = document.getElementById("mealError");
    mealErrorDiv.classList.add("d-none");

    if (mealsData.length === 0) {
        mealErrorDiv.textContent = "Please select at least one meal to create an order.";
        mealErrorDiv.classList.remove("d-none");
        return;
    }

    document.querySelectorAll(".dynamic-input").forEach(el => el.remove());

    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "mealsData";
    input.value = JSON.stringify(mealsData);
    input.classList.add("dynamic-input");
    form.appendChild(input);

    form.submit();
});

/**
 * Atualiza o preço total sempre que há alguma alteração nas checkboxes (meals).
 */
document.querySelectorAll(".row-checkbox").forEach(cb => {
    cb.addEventListener("change", totalPrice);
});

/**
 * Atualiza o preço total sempre que há alguma alteração no número da dose das meals.
 */
document.querySelectorAll("input[type='number']").forEach(input => {
    input.addEventListener("input", totalPrice);
});

/**
 * Inicializa o cálculo do preço total.
 */
totalPrice();


