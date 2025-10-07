const input = document.getElementById("password")
const icon = document.getElementById("showPw")

icon.addEventListener("click", () => {
    if (icon.getAttribute("src") === "/images/eye-solid.svg") {
        icon.setAttribute("src", "/images/eye-slash-solid.svg")
        input.setAttribute("type", "text")
    } else {
        icon.setAttribute("src", "/images/eye-solid.svg")
        input.setAttribute("type", "password")
    }
})