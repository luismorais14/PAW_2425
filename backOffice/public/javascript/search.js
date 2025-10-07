/**
 * Função para procurar restaurantes na página
 * @param {*} event o evento de entrada
 * @returns {void}
 */
function search(event) {
    if (event) event.preventDefault();

    var input, filter, cards, title, description;
    input = document.getElementById("searchBar");
    filter = input.value.toUpperCase();
    
    cards = document.querySelectorAll("#restaurantsRow .col");

    if (!filter.trim()) {
        for (let i = 0; i < cards.length; i++) {
            cards[i].style.display = "";
        }
        return;
    }

    for (let i = 0; i < cards.length; i++) {
        let card = cards[i];
        title = card.querySelector(".card-title");
        description = card.querySelector(".card-text");
        
        if (!title || !description) continue;
        
        let titleText = title.textContent || title.innerText;
        let descText = description.textContent || description.innerText;
        
        if (titleText.toUpperCase().indexOf(filter) > -1 || 
            descText.toUpperCase().indexOf(filter) > -1) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const searchBar = document.getElementById('searchBar');
    if (searchBar) {
        searchBar.addEventListener('input', function() {
            search();
        });
    }
});