let totalSalary = 0;
let totalExpenses = 0;
let expenses = [];
let expenseChart;

const salaryInput = document.getElementById("salary-input");
const setSalaryBtn = document.getElementById("set-salary-btn");

const expenseName = document.getElementById("expense-name");
const expenseAmount = document.getElementById("expense-amount");
const addExpenseBtn = document.getElementById("add-expense-btn");

const totalSalaryText = document.getElementById("total-salary");
const totalExpensesText = document.getElementById("total-expenses");
const remainingBalanceText = document.getElementById("remaining-balance");

const errorMessage = document.getElementById("error-message");
const expenseList = document.getElementById("expense-list");

const warningMessage =
document.getElementById("warning-message");
const downloadBtn =
document.getElementById("download-btn");


// Salary Set
setSalaryBtn.addEventListener("click", () => {

    const salary = Number(salaryInput.value);

    if (salary <= 0) {
        errorMessage.textContent =
            "Please enter a valid salary.";
        return;
    }

    totalSalary = salary;

    localStorage.setItem(
        "salary",
        JSON.stringify(totalSalary)
    );

    totalSalaryText.textContent = totalSalary;

    remainingBalanceText.textContent =
        totalSalary - totalExpenses;

    updateChart();
    checkBalance();

    errorMessage.textContent = "";

});


// Add Expense
addExpenseBtn.addEventListener("click", () => {

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);

    if (name === "" || amount <= 0) {

        errorMessage.textContent =
            "Please enter valid expense details.";

        return;
    }

    if (amount > (totalSalary - totalExpenses)) {

        errorMessage.textContent =
            "Expense exceeds remaining balance.";

        return;
    }

    const expense = {
        name: name,
        amount: amount
    };

    expenses.push(expense);

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

    totalExpenses += amount;

    totalExpensesText.textContent =
        totalExpenses;

    remainingBalanceText.textContent =
        totalSalary - totalExpenses;

    const li = document.createElement("li");

    li.innerHTML = `
        ${name} - ₹${amount}
        <button class="delete-btn">🗑</button>
    `;

    const deleteBtn =
        li.querySelector(".delete-btn");

    deleteBtn.addEventListener("click", () => {

        totalExpenses -= amount;

        totalExpensesText.textContent =
            totalExpenses;

        remainingBalanceText.textContent =
            totalSalary - totalExpenses;

        expenses = expenses.filter(
            item =>
                !(item.name === name &&
                  item.amount === amount)
        );

        localStorage.setItem(
            "expenses",
            JSON.stringify(expenses)
        );

        updateChart();
        checkBalance();

        li.remove();

    });

    expenseList.appendChild(li);

    expenseName.value = "";
    expenseAmount.value = "";

    updateChart();
    checkBalance();

    errorMessage.textContent = "";

});


// Load Data
window.addEventListener("load", () => {

    const savedSalary =
        JSON.parse(localStorage.getItem("salary"));

    const savedExpenses =
        JSON.parse(localStorage.getItem("expenses"));

    if (savedSalary) {

        totalSalary = savedSalary;

        totalSalaryText.textContent =
            totalSalary;
    }

    if (savedExpenses) {

        expenses = savedExpenses;

        expenses.forEach(expense => {

            totalExpenses += expense.amount;

            const li =
                document.createElement("li");

            li.innerHTML = `
                ${expense.name} - ₹${expense.amount}
                <button class="delete-btn">🗑</button>
            `;

            const deleteBtn =
                li.querySelector(".delete-btn");

            deleteBtn.addEventListener("click", () => {

                totalExpenses -= expense.amount;

                totalExpensesText.textContent =
                    totalExpenses;

                remainingBalanceText.textContent =
                    totalSalary - totalExpenses;

                expenses = expenses.filter(
                    item => item !== expense
                );

                localStorage.setItem(
                    "expenses",
                    JSON.stringify(expenses)
                );

                updateChart();
                checkBalance();

                li.remove();

            });

            expenseList.appendChild(li);

        });

        totalExpensesText.textContent =
            totalExpenses;

        remainingBalanceText.textContent =
            totalSalary - totalExpenses;
    }

    updateChart();
    checkBalance();

});


// Chart Function
function updateChart() {

    const ctx =
        document.getElementById("expenseChart");

    if (!ctx) return;

    const remaining =
        totalSalary - totalExpenses;

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {

        type: "pie",

        data: {

            labels: [
                "Remaining Balance",
                "Total Expenses"
            ],

            datasets: [{
                data: [
                    remaining,
                    totalExpenses
                ]
            }]
        }

    });

}

function checkBalance() {

    const balance =
        totalSalary - totalExpenses;

    if (
        totalSalary > 0 &&
        balance <= totalSalary * 0.1
    ) {

        warningMessage.textContent =
            "⚠ Warning: Balance is below 10% of Salary!";

        remainingBalanceText.classList.add(
            "low-balance"
        );

    } else {

        warningMessage.textContent = "";

        remainingBalanceText.classList.remove(
            "low-balance"
        );

    }

}
downloadBtn.addEventListener("click", () => {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Expense Tracker Report", 20, 20);

    doc.setFontSize(12);

    doc.text(
        `Total Salary: ₹${totalSalary}`,
        20,
        40
    );

    doc.text(
        `Total Expenses: ₹${totalExpenses}`,
        20,
        50
    );

    doc.text(
        `Remaining Balance: ₹${totalSalary - totalExpenses}`,
        20,
        60
    );

    let y = 80;

    doc.text("Expense List:", 20, y);

    y += 10;

    expenses.forEach(expense => {

        doc.text(
            `${expense.name} - ₹${expense.amount}`,
            20,
            y
        );

        y += 10;

    });

    doc.save("Expense_Report.pdf");

});