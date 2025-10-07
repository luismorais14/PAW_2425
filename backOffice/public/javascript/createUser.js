document.addEventListener("DOMContentLoaded", () => {
    const selectValue = document.getElementById("validationCustom04");
    const restaurantsList =
      document.getElementsByClassName("form-check-input");

    function isRequired() {
      const isEmployee = selectValue.value === "Employee";

      for (let restaurant of restaurantsList) {
        if (isEmployee) {
          restaurant.setAttribute("required", "");
        } else {
          restaurant.removeAttribute("required")
        }
      }
    }

    selectValue.addEventListener("change", isRequired);
  });