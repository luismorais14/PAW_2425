/**
 * Esta função marca o link ativo na barra de navegação. 
 * 
 * @param {*} event o evento do clique feito pelo utilizador
 */
function setActive(event) {
    let links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.classList.remove('active');
    });

    event.target.classList.add('active');
}

/**
 * Altera a visibilidade de um menu colapsável na barra lateral.
 * 
 * @param {*} event o evento do clique feito pelo utilizador
 * @param {*} elementId submenu 
 */
function toggleCollapse(event, elementId) {
    let element = document.getElementById(elementId);
    
    if (element.classList.contains("show")) {
        element.classList.remove("show"); 
    } else {
        element.classList.add("show"); 
    }
}

/**
 * Abre a barra lateral quando o botão é clicado.
 */
document.getElementById("burger").addEventListener("click", function(event) {
    let sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('show');
});

/**
 * Fecha a barra lateral quando o botão é clicado.
 */
document.getElementById("closeSidebar").addEventListener("click", function() {
    document.querySelector('.sidebar').classList.remove('show');
});