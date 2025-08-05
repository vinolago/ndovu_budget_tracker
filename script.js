let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let budgetChart;

function updateBalance() {
  const income = transactions
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);
  const expense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const balance = income - expense;
  document.getElementById('balance').textContent = `KES ${balance}`;
  updateChart(income, expense);
}

function renderTransactions() {
  const list = document.getElementById('transactions');
  list.innerHTML = '';
  transactions.forEach((tx, index) => {
    const li = document.createElement('li');
    li.className = tx.type;
    li.innerHTML = `${tx.description}: KES ${tx.amount} <button onclick="deleteTransaction(${index})">x</button>`;
    list.appendChild(li);
  });
}

function addTransaction(type) {
  const descInput = document.getElementById(type === 'income' ? 'incomeDesc' : 'expenseDesc');
  const amountInput = document.getElementById(type === 'income' ? 'incomeAmount' : 'expenseAmount');
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!desc || isNaN(amount)) return alert('Fill all fields');
  else if (!desc || !/^[a-zA-Z ]+$/.test(desc)) {
    alert('Description should contain letters only.');
    return;
  }
  else if (isNaN(amount) || amount <= 0) {
    alert('Amount must be a positive number.');
    return;
  }
  

  const transaction = { description: desc, amount, type };
  transactions.push(transaction);
  localStorage.setItem('transactions', JSON.stringify(transactions));

  descInput.value = '';
  amountInput.value = '';

  updateBalance();
  renderTransactions();
}

function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem('transactions', JSON.stringify(transactions));
  updateBalance();
  renderTransactions();
}

function updateChart(income, expense) {
  const ctx = document.getElementById('budgetChart').getContext('2d');
  Chart.register(ChartDataLabels);

  if (budgetChart) {
    budgetChart.data.datasets[0].data = [income, expense];
    budgetChart.update();
    return;
  }

  budgetChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [{
        data: [income, expense],
        backgroundColor: ['#00b894', '#d63031'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        datalabels: {
          formatter: (value, ctx) => {
            let data = ctx.chart.data.datasets[0].data;
            let total = data.reduce((acc, val) => acc + val, 0);
            let percent = total ? (value / total * 100).toFixed(1) : 0;
            return `${percent}%`;
          },
          color: '#fff',
          font: { weight: 'bold', size: 14 }
        }
      }
    }
  });
}

window.onload = function () {
  updateBalance();
  renderTransactions();
};
