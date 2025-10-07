let imagesData = []
let imagesAlreadyPosted = []
let allImages = []
let imagesToDeleteFromAlreadyPosted = []

let savedNumber = number
const phoneNumber = document.getElementById("formGroupExampleInput4")
const scrollLeft = document.getElementById('scrollLeft')
const scrollRight = document.getElementById('scrollRight')
const imgI = document.getElementById("img-preview");
const buttonI = document.getElementById("buttonImg");
const form = document.getElementById("formData")
const imagesOnData = imagesBD
const paymentMethods = payment


document.addEventListener("DOMContentLoaded", function () {
    const check = document.getElementById("payment")
    if (paymentMethods)
        Array.from(check.children).forEach(child => {
            if (paymentMethods.includes(child.value)) {
                child.checked = true
            }
        })

    if (savedNumber) {
        savedNumber = savedNumber
        const match = savedNumber.match(/^(\+\d{1,3})(\d{9,})$/);
        if (match) { 
            phoneNumber.setAttribute("value", match[2]); 

            const selectElement = document.querySelector('.form-select');
            const options = selectElement.querySelectorAll('option');

            options.forEach(option => {
                if (option.value == match[1]) {
                    option.selected = true
                }
            })
        }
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
})

/**
 * Evento de alteração do campo de input de imagem.
 * Este evento carrega a imagem selecionada, cria uma URL temporária e a mostra para o usuário.
 */
document.getElementById("inputImage").addEventListener("change", (event) => {
  const imagem = event.target.files[0];
  if (!imagem) return;

  const urlTemporaria = URL.createObjectURL(imagem);
  const imgem = new Image();

  imgem.onload = function () {

    imagesData.push({ src: urlTemporaria, blob: imagem });
    allImages.push(urlTemporaria)

    imgI.src = urlTemporaria;
    imgI.hidden = false;
    buttonI.hidden = false;

    if (allImages.length > 1) {
      scrollLeft.hidden = false;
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
  const indexAll = allImages.findIndex(img => decodeURIComponent(imgP.src).includes(img));

  if (indexAll !== -1) {
    allImages.splice(indexAll, 1)

    if (indexInsert !== -1) {
      URL.revokeObjectURL(imagesData[indexInsert].src);
      imagesData.splice(indexInsert, 1);
    } else {
      const indexPosted = imagesAlreadyPosted.findIndex(img => decodeURIComponent(imgP.src).includes(img));
      imagesToDeleteFromAlreadyPosted.push(imagesAlreadyPosted[indexPosted])
    }
  }

  if (allImages.length > 0) {
    const novaIndex = indexAll > 0 ? indexAll - 1 : 0;
    imgP.src = allImages[novaIndex];
  } else if (allImages.length == 1) {
    scrollLeft.hidden = true;
    scrollRight.hidden = true;
  } else {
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
  const index = allImages.findIndex(item => decodeURIComponent(imgP.src).includes(item));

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

  if (newIndex == (allImages.length -1) && allImages.length > 1) {
    scrollLeft.hidden = false
    scrollRight.hidden = true
  } else {
    scrollRight.hidden = false
  }
});


/**
 * Evento ao enviar o formulário.
 * Este evento captura as informações do formulário, valida os métodos de pagamento selecionados,
 * adiciona as imagens ao FormData e envia os dados para o servidor. Dependendo da ação (criar, atualizar ou eliminar),
 * ele faz uma requisição para a URL correspondente e redireciona o usuário com o resultado da operação.
 * 
 * @async
 * @function handleFormSubmit
 * @param {Event} event - O evento de envio do formulário.
 * @returns {void}
 */
form.addEventListener("submit", async (event) => {
  event.preventDefault()

  const paymentCheckboxes = document.querySelectorAll('input[name="payment[]"]');
  const isPaymentSelected = Array.from(paymentCheckboxes).some(checkbox => checkbox.checked);

    if (!isPaymentSelected) {
        alert("Please select at least one payment method.");
        return;
    }

  const submiter = event.submitter;
  const actionType = submiter.value;

  const formData = new FormData(form)

  if (imagesData.length > 0) {
    imagesData.forEach(img => {
      formData.append("images[]", img.blob)
    })
  }

  if (imagesToDeleteFromAlreadyPosted.length > 0) {
    formData.append("imagesToDelete", JSON.stringify(imagesToDeleteFromAlreadyPosted))
  }

  try {
    url = "/restaurant/create"
    if (actionType === "update") {
      url = `/restaurant/${idRestaurant}/update`
    }else if (actionType === "Delete") {
      url = `/restaurant/${idRestaurant}/delete`
    }
    console.log(actionType, url)
    const response = await fetch(url, {
      method: actionType === "Delete" ? "DELETE" : "POST",
      body: actionType === "Delete" ? null : formData
    });

    const result = await response.json();

    
    if (actionType === "Delete" || actionType === "update") {
      if (response.ok) {
        window.location.href = `/home?success=${result.success}`
      } else {
        window.location.href = `/home?error=${result.error}`
      }
    }else {
        if (response.ok) {
            window.location.href = `/restaurant/${result.id}?success=${result.success}`
        } else {
        window.location.href = `/home?error=${result.error}`
        }
    }
  } catch (err) {
    console.log("Erro:", err);
  }
})