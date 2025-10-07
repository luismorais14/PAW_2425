/**
 * Este evento é executado, quando o conteúdo da página da dashboard estiver totalmente,
 * carregado enviando assim os dois gráficos para a página.
 */
document.addEventListener('DOMContentLoaded', function () {
    const topEmployeesElement = document.getElementById('chart-data1');
    const topEmployees = JSON.parse(topEmployeesElement.getAttribute('data-top-employees'));

    const topDishElement = document.getElementById('chart-data2');
    const topDish = JSON.parse(topDishElement.getAttribute('data-top-dish'));

    employeeStatsChar(topEmployees);
    bestDishes(topDish);
})

/**
 * Esta função cria um gráfico de barras, responsável por apresentar os funcionários
 * com mais vendas, neste caso com mais orders associadas.
 * 
 * @param {*} topEmployees o top 5 de funcionários com mais vendas.
 */
function employeeStatsChar(topEmployees) {
    const labels = [];
    const numbOrders = [];

    topEmployees.forEach(empl => {
      labels.push(empl.employee.name);
      numbOrders.push(empl.counter);
    })
    
    const data = {
        labels: labels,
        datasets: [{
            label: 'Employees best sales',
            data: numbOrders,
            backgroundColor: [
                'rgba(255, 99, 132, 0.2)',
                'rgba(255, 159, 64, 0.2)',
                'rgba(255, 205, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
                'rgba(54, 162, 235, 0.2)'
            ],
            borderColor: [
                'rgb(255, 99, 132)',
                'rgb(255, 159, 64)',
                'rgb(255, 205, 86)',
                'rgb(75, 192, 192)',
                'rgb(54, 162, 235)'
            ],
            borderWidth: 1
        }]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1 
                    }
                }
            }
        },
    };

    const myChart = new Chart(
        document.getElementById('myChart'),
        config
    );
}

/**
 * Esta função cria um gráfico de pizza, responsável por apresentar os pratos
 * com mais vendas, neste caso com mais orders associadas.
 * 
 * @param {*} topDish o top 3 de pratos com mais vendas
 */
function bestDishes(topDish) {
    const labels = [];
    const numbOrders = [];

    topDish.forEach(dish => {
        labels.push(dish.name);
        numbOrders.push(dish.counter);
    })

    const data = {
        labels: labels,
        datasets: [{
          data: numbOrders,
          backgroundColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)',
            'rgb(255, 205, 86)'
          ],
          hoverOffset: 4
        }]
    };

    const config = {
        type: 'pie',
        data: data,
        options: {
            plugins: {
                title: {
                    display: true,
                    text: 'Dishes best sales'
                }
            }
        }
    };

    const myChart = new Chart(
        document.getElementById('myChart2'),
        config
    );
}


