const selectedIds = [];
const checkboxes = document.querySelectorAll(".row-checkbox");
const deleteButton = document.getElementById("deleteButton");
var confirmDeleteButton = document.getElementById("confirmDelete");
const removeModal = new bootstrap.Modal(document.getElementById("removeModal"));
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

deleteButton.style.display = "none";

/**
 * Ativa ou desativa todas as checkboxes e caso
 * ative vai ser chamada a função para aparecer
 * o botão de delete.
 */
document.addEventListener("DOMContentLoaded", function () {
  const checkAll = document.getElementById("checkAll");
  checkAll.addEventListener("change", () => {
    checkboxes.forEach((checkbox) => {
      checkbox.checked = checkAll.checked;
    });
    activeButton();
  });

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", activeButton);
  });
});

/**
 * Ativa o botão de delete caso alguma checkbox esteja ativada.
 */
function activeButton() {
  let anyChecked = false;

  checkboxes.forEach((checkBox) => {
    if (checkBox.checked) {
      anyChecked = true;
    }
  });

  deleteButton.style.display = anyChecked ? "block" : "none";
}

/**
 * Abre o modal para o utilizador confirma se quer ou 
 * não apagar os elementos selecionados.
 */
deleteButton.addEventListener("click", function () {
  removeModal.show();
});

/**
 * Envia um pedido para fazer o delete de todos os items selecionados
 * para o servidor quando o botão de confirmação do delete
 * é selecionado ao carregar no modal.
 */
if (confirmDeleteButton) {
  confirmDeleteButton.addEventListener("click", function () {
    const getIds = [];

    const getIdRest = document.getElementById("restaurantID");
    const restaurantID = getIdRest.dataset.restaurantId;

    checkboxes.forEach((checkbox) => {
      if (checkbox.checked) {
        const userId = checkbox.id.replace("box", "");
        getIds.push(userId);
      }
    });

    fetch(`/restaurant/${restaurantID}/delete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: getIds }),
    })
      .then((response) => response.json())
      .then((data) => {
        location.reload();
      })
      .catch((error) => console.error("Error removing:", error));
  });
}

/**
 * Envia um pedido para fazer o delete de todos os items selecionados
 * para o servidor quando o botão de confirmação do delete
 * é selecionado ao carregar no modal.
 */
if (confirmDeleteBtn) {
  confirmDeleteBtn.addEventListener("click", function () {
    const getIds = [];

    checkboxes.forEach((checkbox) => {
      if (checkbox.checked) {
        const userId = checkbox.id.replace("box", "");
        getIds.push(userId);
      }
    });

    fetch(`/home/manageUsers/delete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: getIds }),
    })
      .then((response) => response.json())
      .then((data) => {
        location.reload();
      })
      .catch((error) => console.error("Error removing:", error));
  });
}
