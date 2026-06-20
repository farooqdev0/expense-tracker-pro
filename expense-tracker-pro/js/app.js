const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");

const transactionList = document.getElementById("transactionList");

const balance = document.getElementById("balance");
const incomeTotal = document.getElementById("incomeTotal");
const expenseTotal = document.getElementById("expenseTotal");
const netBalance = document.getElementById("netBalance");

const monthIncome = document.getElementById("monthIncome");
const monthExpense = document.getElementById("monthExpense");

const budgetInput = document.getElementById("budgetInput");
const budgetProgress = document.getElementById("budgetProgress");
const budgetStatus = document.getElementById("budgetStatus");

const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");
const currencySelect = document.getElementById("currency");

let transactions =
JSON.parse(
localStorage.getItem("transactions")
) || [];

let budget =
parseFloat(
localStorage.getItem("budget")
) || 0;

let currency =
localStorage.getItem("currency") || "₹";

currencySelect.value = currency;

let chart;

/* =====================
   ADD TRANSACTION
===================== */

function addTransaction(){

    const title =
    titleInput.value.trim();

    const amount =
    parseFloat(
    amountInput.value
    );

    const category =
    categoryInput.value;

    const type =
    typeInput.value;

    if(!title || !amount){

        showToast(
        "Fill All Fields"
        );

        return;
    }

    transactions.push({

        id: Date.now(),

        title,

        amount,

        category,

        type,

        date:
        new Date()
        .toLocaleDateString()

    });

    saveData();

    clearInputs();

    showToast(
    "Transaction Added"
    );
}

/* =====================
   RENDER
===================== */

function renderTransactions(){

    const search =
    searchInput.value
    .toLowerCase();

    const filtered =
    transactions.filter(item =>

        item.title
        .toLowerCase()
        .includes(search)

    );

    if(filtered.length === 0){

        transactionList.innerHTML =

        `
        <div class="empty-state">

            <h3>
            📭 No Transactions Found
            </h3>

            <p>
            Add your first transaction
            to get started.
            </p>

        </div>
        `;

        updateSummary();

        return;
    }

    transactionList.innerHTML = "";

    filtered
    .slice()
    .reverse()
    .forEach(item => {

        const sign =
        item.type === "income"
        ? "+"
        : "-";

        const color =
        item.type === "income"
        ? "income-text"
        : "expense-text";

        const badge =
        item.category
        .toLowerCase();

        const div =
        document.createElement("div");

        div.className =
        "transaction-item";

        div.innerHTML =

        `
        <div class="transaction-info">

            <div class="transaction-title">

                ${item.title}

            </div>

            <div class="transaction-date">

                📅 ${item.date}

            </div>

            <span
            class="transaction-category ${badge}">

                ${item.category}

            </span>

        </div>

        <div class="transaction-amount ${color}">

            ${sign}
            ${currency}${item.amount}

        </div>

        <div>

            <button
            class="edit-btn"
            onclick="editTransaction(${item.id})">

            Edit

            </button>

            <button
            class="delete-btn"
            onclick="deleteTransaction(${item.id})">

            Delete

            </button>

        </div>
        `;

        transactionList.appendChild(div);

    });

    updateSummary();
}

/* =====================
   EDIT
===================== */

function editTransaction(id){

    const item =
    transactions.find(
    t => t.id === id
    );

    if(!item) return;

    const newTitle =
    prompt(
    "Edit Title",
    item.title
    );

    if(newTitle){

        item.title =
        newTitle;

        saveData();

        showToast(
        "Updated"
        );
    }
}

/* =====================
   DELETE
===================== */

function deleteTransaction(id){

    if(
    !confirm(
    "Delete Transaction?"
    )
    ){
        return;
    }

    transactions =
    transactions.filter(
    item =>
    item.id !== id
    );

    saveData();

    showToast(
    "Deleted"
    );
}

/* =====================
   SUMMARY
===================== */

function updateSummary(){

    let income = 0;
    let expense = 0;

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    const month =
    new Date().getMonth();

    const year =
    new Date().getFullYear();

    transactions.forEach(item => {

        const d =
        new Date(item.date);

        if(item.type === "income"){

            income += item.amount;

        }else{

            expense += item.amount;
        }

        if(
            d.getMonth() === month &&
            d.getFullYear() === year
        ){

            if(item.type === "income"){

                monthlyIncome += item.amount;

            }else{

                monthlyExpense += item.amount;
            }
        }

    });

    const totalBalance =
    income - expense;

    balance.textContent =
    `${currency}${totalBalance.toFixed(2)}`;

    incomeTotal.textContent =
    `${currency}${income.toFixed(2)}`;

    expenseTotal.textContent =
    `${currency}${expense.toFixed(2)}`;

    netBalance.textContent =
    `${currency}${totalBalance.toFixed(2)}`;

    monthIncome.textContent =
    `${currency}${monthlyIncome.toFixed(2)}`;

    monthExpense.textContent =
    `${currency}${monthlyExpense.toFixed(2)}`;

    updateBudget(expense);

    updateChart(
    income,
    expense
    );
}

/* =====================
   BUDGET
===================== */

function setBudget(){

    budget =
    parseFloat(
    budgetInput.value
    );

    localStorage.setItem(
    "budget",
    budget
    );

    updateSummary();

    showToast(
    "Budget Saved"
    );
}

function updateBudget(expense){

    if(budget <= 0) return;

    const percent =

    Math.min(
    (expense / budget) * 100,
    100
    );

    budgetProgress.style.width =
    percent + "%";

    if(percent < 70){

        budgetProgress.style.background =
        "#22c55e";

    }else if(percent < 90){

        budgetProgress.style.background =
        "#f59e0b";

    }else{

        budgetProgress.style.background =
        "#ef4444";
    }

    budgetStatus.textContent =

    `Spent ${currency}${expense}
     of ${currency}${budget}`;
}

/* =====================
   CHART
===================== */

function updateChart(
income,
expense
){

    const ctx =
    document
    .getElementById(
    "expenseChart"
    );

    if(chart){

        chart.destroy();
    }

    chart =
    new Chart(ctx,{

        type:"pie",

        data:{

            labels:[
            "Income",
            "Expense"
            ],

            datasets:[{

                data:[
                income,
                expense
                ],

                backgroundColor:[
                "#22c55e",
                "#ef4444"
                ]

            }]
        }
    });
}

/* =====================
   STORAGE
===================== */

function saveData(){

    localStorage.setItem(
    "transactions",
    JSON.stringify(
    transactions
    )
    );

    renderTransactions();
}

/* =====================
   EXPORT JSON
===================== */

function exportData(){

    const blob =
    new Blob(

    [
    JSON.stringify(
    transactions,
    null,
    2
    )
    ],

    {
        type:
        "application/json"
    });

    const link =
    document.createElement("a");

    link.href =
    URL.createObjectURL(
    blob
    );

    link.download =
    "expense-data.json";

    link.click();
}

/* =====================
   EXPORT CSV
===================== */

function exportCSV(){

    let csv =
    "Title,Amount,Category,Type,Date\n";

    transactions.forEach(item => {

        csv +=

        `${item.title},
${item.amount},
${item.category},
${item.type},
${item.date}\n`;

    });

    const blob =
    new Blob(
    [csv],
    {
        type:
        "text/csv"
    });

    const link =
    document.createElement("a");

    link.href =
    URL.createObjectURL(
    blob
    );

    link.download =
    "expense-data.csv";

    link.click();
}

/* =====================
   CLEAR ALL
===================== */

function clearAllData(){

    if(
    !confirm(
    "Delete All?"
    )
    ){
        return;
    }

    transactions = [];

    localStorage.removeItem(
    "transactions"
    );

    renderTransactions();
}

/* =====================
   SEARCH
===================== */

searchInput.addEventListener(
"input",
renderTransactions
);

/* =====================
   CURRENCY
===================== */

currencySelect.addEventListener(
"change",
() => {

currency =
currencySelect.value;

localStorage.setItem(
"currency",
currency
);

updateSummary();

}
);

/* =====================
   THEME
===================== */

themeBtn.addEventListener(
"click",
() => {

document.body.classList.toggle(
"light-mode"
);

}
);

/* =====================
   HELPERS
===================== */

function clearInputs(){

    titleInput.value = "";
    amountInput.value = "";
}

function showToast(message){

    const toast =
    document.getElementById(
    "toast"
    );

    toast.textContent =
    message;

    toast.classList.add(
    "show"
    );

    setTimeout(() => {

        toast.classList.remove(
        "show"

        );

    },2000);
}

/* =====================
   INIT
===================== */

renderTransactions();
updateSummary();