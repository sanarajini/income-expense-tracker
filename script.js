const form = document.getElementById("transactionForm");
const list = document.getElementById("transactionList");
const message = document.getElementById("message");
const dateInput = document.getElementById("date");
let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
dateInput.value = new Date().toISOString().slice(0, 10);

const money = value => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR"
}).format(value);

function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  render();
}
function render() {
  const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("totalIncome").textContent = money(income);
  document.getElementById("totalExpense").textContent = money(expense);
  document.getElementById("balance").textContent = money(income - expense);
  if (!transactions.length) {
    list.innerHTML = '<p class="empty">No transactions yet. Add your first transaction above.</p>';
    return;
  }
  list.innerHTML = "";
  [...transactions].reverse().forEach(t => {
    const row = document.createElement("div");
    row.className = "transaction";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = t.description;
    const meta = document.createElement("small");
    meta.textContent = `${t.category} · ${t.date}`;
    details.append(title, meta);
    const right = document.createElement("div");
    right.className = "amount " + t.type;
    right.textContent = `${t.type === "income" ? "+" : "−"}${money(t.amount)}`;
    const del = document.createElement("button");
    del.className = "delete";
    del.type = "button";
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete ${t.description}`);
    del.addEventListener("click", () => {
      transactions = transactions.filter(item => item.id !== t.id);
      save();
    });
    right.append(del);
    row.append(details, right);
    list.append(row);
  });
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const description = document.getElementById("description").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;
  const date = dateInput.value;
  if (!description || !date || !Number.isFinite(amount) || amount <= 0) {
    message.textContent = "Enter a description, date and an amount greater than zero.";
    return;
  }
  transactions.push({ id: crypto.randomUUID(), description, amount, type, category, date });
  message.textContent = "";
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  save();
});
document.getElementById("clearAll").addEventListener("click", () => {
  if (confirm("Delete all transactions?")) {
    transactions = [];
    save();
  }
});
render();
