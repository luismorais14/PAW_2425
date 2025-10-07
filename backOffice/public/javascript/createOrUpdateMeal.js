let imagesData = []
let imagesAlreadyPosted = []
let allImages = []
let imagesToDeleteFromAlreadyPosted = []
const scrollLeft = document.getElementById('scrollLeft')
const scrollRight = document.getElementById('scrollRight')
const form = document.getElementById("formData")
const imgI = document.getElementById("img-preview");
const buttonI = document.getElementById("buttonImg");
const restaurantId = document.getElementById("restaurantId").value;


document.addEventListener("DOMContentLoaded", function () {
  if (multiplyOn == 'on') {
    document.getElementById("multiply").hidden = true
  }
  
  const textareas = document.querySelectorAll("textarea");

  textareas.forEach(textarea => {

      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";


      textarea.addEventListener("input", function () {
          this.style.height = "auto";
          this.style.height = this.scrollHeight + "px";
      });
  });

  imagesOnData.forEach(img => {
    imagesAlreadyPosted.push(img)
    allImages.push(img)
  })

  if (allImages[0] && allImages.length == 1) {
    imgI.src = allImages[0]
    imgI.hidden = false
    buttonI.hidden = false

  } else if (allImages[0] && allImages.length > 1){
    imgI.src = allImages[0]
    imgI.hidden = false
    buttonI.hidden = false
    scrollRight.hidden = false
  }

  Object.keys(ingredients).forEach(ing => {
    addIngredientInicial(ingredients[ing])
  })

})

/**
 * Adiciona um novo ingrediente no formulário de forma dinâmica.
 * 
 * @function addMeal
 */
function addMeal() {
    document.addEventListener("DOMContentLoaded", () => {
      
    })
    const selected = document.getElementById("ingredient-select")

    const selectedOption = selected.options[selected.selectedIndex];

    if (!selectedOption || !selectedOption.value) return;

    const id = selectedOption.value;
    const name = selectedOption.getAttribute('data-name');

    if (document.getElementById(`ingredient-${id}`)) {
        alert('Ingrediente já adicionado!');
        return;
    }

    const container = document.createElement('div');
    container.className = 'd-flex align-items-center justify-content-between bg-light p-2 rounded mb-2';
    container.id = `ingredient-${id}`;

    container.innerHTML = `
      <span class="me-2">${name}</span>
      <button type="button" class="btn btn-sm btn-danger" onclick="this.parentElement.remove()">X</button>
      <input type="hidden" name="ingredients[]" value="${id}">
    `;

    document.getElementById('ingredients').appendChild(container);  
    select.selectedIndex = 0;
}

/**
 * Atualiza a preview ao escolher uma nova imagem para upload.
 * 
 * @event change
 * @param {Event} event - Evento de mudança do input de imagem.
 */
document.getElementById("inputImage").addEventListener("change", (event) => {
  const imagem = event.target.files[0];

  if (!imagem) return;

  const urlTemporaria = URL.createObjectURL(imagem);
  const imgem = new Image();

  imgem.onload = function () {

    const img = document.getElementById("img-preview");
    const button = document.getElementById("buttonImg");

    imagesData.push({ src: urlTemporaria, blob: imagem });
    allImages.push(urlTemporaria)

    img.src = urlTemporaria;
    img.hidden = false;
    button.hidden = false;

    if (allImages.length > 1) {
      if (scrollLeft) scrollLeft.hidden = false;
    }
  }

  imgem.src = urlTemporaria;
})

/**
 * Remove a imagem atual exibida e atualiza os arrays.
 * 
 * @event click
 * @param {Event} event - Evento de clique no botão de remover imagem.
 */
document.getElementById("buttonImg").addEventListener('click', (event) => {
  event.preventDefault()
  let imgP = document.getElementById("img-preview")
  const indexInsert = imagesData.findIndex(img => img.src === imgP.src);
  const indexAll = allImages.findIndex(img =>  decodeURIComponent(imgP.src).includes(img));
  
  if (indexAll !== -1) {
    allImages.splice(indexAll, 1)
    
    if (indexInsert !== -1) {
      URL.revokeObjectURL(imagesData[indexInsert]);
      imagesData.splice(indexInsert, 1);
    } else {
      const indexPosted = imagesAlreadyPosted.findIndex(img =>  decodeURIComponent(imgP.src).includes(img));
      imagesToDeleteFromAlreadyPosted.push(imagesAlreadyPosted[indexPosted])
    }
  }
  
  if (allImages.length > 0) {
    const novaIndex = indexAll > 0 ? indexAll - 1 : 0;
    imgP.src = allImages[novaIndex];
  } else if (allImages.length == 1) { 
    scrollLeft.hidden = true;
    scrollRight.hidden = true;
  }else {
    imgP.hidden = true;
    event.target.hidden = true;
    scrollLeft.hidden = true;
    scrollRight.hidden = true;
  }
})

/**
 * vai para a imagem anterior no array de imagens.
 * 
 * @event click
 */
scrollLeft.addEventListener('click', () => {
  let imgP = document.getElementById("img-preview")
  const index = allImages.findIndex(item =>decodeURIComponent(imgP.src).includes(item));

  let newIndex = index - 1
 
  imgP.src = allImages[newIndex]

  if (newIndex == 0 && allImages.length > 1) {
    scrollLeft.hidden = true
    scrollRight.hidden = false
  } else {
    scrollRight.hidden = false
  }
});

/**
 * vai para a imagem seguint no array de imagens.
 * 
 * @event click
 */
scrollRight.addEventListener('click', () => {
  let imgP = document.getElementById("img-preview")
  const index = allImages.findIndex(item => imgP.src.includes(item));

  const newIndex = index + 1

  imgP.src = allImages[newIndex]

  if (newIndex == (allImages.length -1)  && allImages.length > 1) {
    scrollLeft.hidden = false
    scrollRight.hidden = true
  } else {
    scrollRight.hidden = false
  }
});

/**
 * Gerencia o envio do formulário de criação/edição de prato (meal).
 * 
 * - Deleta a refeição se o botão 'Delete' for clicado.
 * - Valida dados antes de enviar (ingredientes e imagens).
 * - Adiciona dinamicamente imagens e ingredientes ao FormData.
 * 
 * @event submit
 * @param {Event} event - Evento de envio do formulário.
 */
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submiter = event.submitter;
  const actionType = submiter.value;

  let url = `/restaurant/${restaurantId}/menu/meal`;
  if (document.getElementById("mealId").value != '') {
    url += `/${document.getElementById("mealId").value}`;
  }

  if (actionType === "Delete") {
    try {
      const response = await fetch(`${url}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("Erro ao guardar:", result.error || "Erro ao guardar a meal.");
        window.location.href = `/restaurant/${restaurantId}/menu?error=${result.error || "Erro ao guardar a meal."}`;
      } else {
        window.location.href = `/restaurant/${restaurantId}/menu?success=${result.success}`;
      }
    } catch (err) {
      console.log("Erro ao deletar:", err);
    }
    return;
  }

  const currentForm = document.getElementById('formData');

  if (allImages.length === 0) {
    alert('You need to add images');
    return;
  }

  const ingredientsContainer = document.getElementById("ingredients");
  if (ingredientsContainer.children.length === 0) {
    alert('You need to add ingredients');
    return;
  }

  const formData = new FormData(currentForm);

  imagesData.forEach(img => {
    formData.append("images[]", img.blob);
  });

  imagesToDeleteFromAlreadyPosted.forEach(img => {
    formData.append("imagesToDelete[]", img);
  });

  for (const child of ingredientsContainer.children) {
    const ingredientContent = child.querySelector("label").textContent;
    const ingredientName = child.querySelector("input").name;
    const ingredientAmount = child.querySelector("input").value;

    if (!ingredientAmount) {
      alert('You need to set an amount for every ingredient');
      return;
    }

    formData.append(`ingredients[]`, JSON.stringify({
      id: ingredientName,
      amount: ingredientAmount,
      unit: "g",
      name: ingredientContent
    }));
  }

  formData.append("typeSubmite", actionType);

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Erro ao guardar:", result.error || "Erro ao guardar a meal.");
      window.location.href = `/restaurant/${restaurantId}/menu?error=${result.error || "Erro ao guardar a meal."}`;
    } else {
      window.location.href = `/restaurant/${restaurantId}/menu?success=${result.success}`;
    }
  } catch (err) {
    console.log("Erro ao enviar:", err);
  }
});

/**
 * Busca ingredientes na API da Spoonacular e mete no select de ingredientes, o resultado.
 * 
 * @async
 * @function search
 */
async function search() {
  const input = document.getElementById("ingredientSearch")
  const select = document.getElementById("ingredient-select")

  select.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.disabled = true;
  defaultOption.selected = true;
  defaultOption.textContent = "Choose an ingredient...";
  select.appendChild(defaultOption);

  const response = await fetch(`/api/ingredients?value=${input.value}`);
  const data = await response.json();

  Object.keys(data).forEach(async img => {
    let option = document.createElement("option")
    option.textContent = data[img].name
    option.setAttribute("name", "Ingredient")
    option.setAttribute("value", data[img].id)
    select.append(option)
  })
}

/**
 * Adiciona o ingrediente selecionado no formulário.
 * 
 * @async
 * @function addIngredient
 */
async function addIngredient() {
  const div = document.getElementById("ingredients");
  const select = document.getElementById("ingredient-select");
  const value = select.value;
  const text = select.options[select.selectedIndex].text;

  if (document.getElementById(`ingredient-${value}`)) {
    alert("Ingrediente já adicionado!");
    return;
  }

  try {
    await createElementsForIngredient(value, text, "")
  } catch (error) {
    console.error("Error creating ingredient element:", error);
  }
}

/**
 * Adiciona ingredientes já existentes da base de Dados no formulário.
 * 
 * @async
 * @function addIngredientInicial
 * @param {Object} ingredient - Objeto contendo dados do ingrediente inicial.
 */
async function addIngredientInicial(ingredient) {
  value = ingredient.id
  text = ingredient.name
  textContent = ingredient.amount

  try {
    await createElementsForIngredient(value, text, textContent)
  } catch (error) {
    console.error("Error creating ingredient element:", error);
  }
  
}

document.getElementById('NotUseMultiply').addEventListener("change", (event) => {
  const multiplyInput = document.getElementById("multiply");

  if (event.target.checked) {
    multiplyInput.value = 1; 
    multiplyInput.hidden = true; 
  } else {
    multiplyInput.hidden = false; 
  }
})

/**
 * Cria os elementos HTML necessários para exibir e configurar um ingrediente no formulário.
 * 
 * @async
 * @function createElementsForIngredient
 * @param {string} value - ID do ingrediente.
 * @param {string} text - Nome do ingrediente.
 * @param {string} textContent - Quantidade inicial do ingrediente.
 */
async function createElementsForIngredient(value, text, textContent) {
  const responseWithMoreInformation = await fetch(`/api/ingredientsInformation?value=${value}`)
  const data = await responseWithMoreInformation.json()
  
  const weightPerServing = data.nutrition.weightPerServing.amount
  const unitPerServing = data.nutrition.weightPerServing.unit

  const div = document.getElementById("ingredients");
  const newDiv = document.createElement("div");
  newDiv.className = "row align-items-center mb-2";
  newDiv.id = `ingredient-${value}`;

  const labelDiv = document.createElement("div");
  labelDiv.className = "col-4 col-md-3 d-flex align-items-center gap-2";

  const label = document.createElement("label");
  label.setAttribute("for", `amount-${value}`);
  label.className = "form-label mb-0 fw-bold";
  label.textContent = text;

  const infoIcon = document.createElement("i");
  infoIcon.innerHTML = "?"
  infoIcon.className = "bi bi-question-circle text-primary";
  infoIcon.setAttribute("tabindex", "0");
  infoIcon.setAttribute("data-bs-toggle", "popover");
  infoIcon.setAttribute("data-bs-trigger", "focus");
  infoIcon.setAttribute("data-bs-content", `1 amount of ${text} is ${weightPerServing} ${unitPerServing}`);
  infoIcon.style.cursor = "pointer";

  labelDiv.appendChild(label);
  labelDiv.appendChild(infoIcon);

  const inputDiv = document.createElement("div");
  inputDiv.className = "col-5 col-md-6";
  const input = document.createElement("input");
  input.step = 0.01;
  input.type = "number";
  input.min = 0;
  input.step = 0.01;
  input.required = true;
  input.id = `amount-${value}`;
  input.name = value;
  input.value = textContent;
  input.className = "form-control";
  input.placeholder = "Amount";
  inputDiv.appendChild(input);

  const btnDiv = document.createElement("div");
  btnDiv.className = "col-3 col-md-3 text-end";
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-danger btn-sm";
  removeBtn.innerHTML = '<i class="bi bi-trash"></i>';
  removeBtn.onclick = () => newDiv.remove();
  btnDiv.appendChild(removeBtn);

  newDiv.appendChild(labelDiv);
  newDiv.appendChild(inputDiv);
  newDiv.appendChild(btnDiv);
  div.appendChild(newDiv);

  const popoverTrigger = newDiv.querySelector('[data-bs-toggle="popover"]');
  if (popoverTrigger) {
    new bootstrap.Popover(popoverTrigger);
  }
}
