/**
 * Este script valida o formulário para a criação de um utilizador.
 */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("createUser");

  form.addEventListener(
    "submit",
    function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    false
  );
});
