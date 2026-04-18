const form = document.getElementById("form");
const list = document.getElementById("list");
const totalEl = document.getElementById("total");

const budgetInput = document.getElementById("budget");
const warningText = document.getElementById("warning");
const toggleBtn = document.getElementById("toggleMode");

const categorySelect = document.getElementById("category");
const customCategoryGroup = document.getElementById("customCategoryGroup");
const customCategoryInput = document.getElementById("customCategory");

let items = JSON.parse(localStorage.getItem("items")) || [];
let budget = localStorage.getItem("budget") || 0;

// DARK MODE
let darkMode = localStorage.getItem("darkMode");
if (darkMode === "true") {
  document.body.classList.add("dark");
}

toggleBtn.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
};

// FORMAT
function formatRupiah(x) {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function parseRupiah(x) {
  return Number(x.replace(/\./g, ""));
}

// INPUT FORMAT
document.getElementById("amount").oninput = e => {
  let val = e.target.value.replace(/\D/g, "");
  e.target.value = formatRupiah(val);
};

budgetInput.oninput = e => {
  let val = e.target.value.replace(/\D/g, "");
  e.target.value = formatRupiah(val);
  budget = parseRupiah(val);
  localStorage.setItem("budget", budget);
  updateUI();
};

// CUSTOM CATEGORY
categorySelect.onchange = () => {
  customCategoryGroup.style.display =
    categorySelect.value === "custom" ? "block" : "none";
};

// SAVE
function save() {
  localStorage.setItem("items", JSON.stringify(items));
}

// UI
function updateUI() {
  list.innerHTML = "";
  let total = 0;
  let categoryTotals = {};

  items.forEach((item, i) => {
    total += item.amount;

    if (!categoryTotals[item.category]) {
      categoryTotals[item.category] = 0;
    }
    categoryTotals[item.category] += item.amount;

    const li = document.createElement("li");
    li.innerHTML = `
      ${item.name} - Rp ${formatRupiah(item.amount)} (${item.category})
      <button class="delete" onclick="deleteItem(${i})">X</button>
    `;
    list.appendChild(li);
  });

  totalEl.innerText = formatRupiah(total);

  if (budget > 0) {
    if (total > budget) {
      warningText.innerText = "⚠️ Melebihi budget!";
      totalEl.className = "over-budget";
    } else {
      warningText.innerText = "✅ Aman";
      totalEl.className = "safe";
    }
  }

  updateChart(categoryTotals);
}

// DELETE
function deleteItem(i) {
  items.splice(i, 1);
  save();
  updateUI();
}

// ADD
form.onsubmit = e => {
  e.preventDefault();

  let name = document.getElementById("name").value;
  let amount = parseRupiah(document.getElementById("amount").value);
  let category = categorySelect.value;

  if (category === "custom") {
    category = customCategoryInput.value;
  }

  if (!name || !amount || !category) {
    alert("Isi semua data!");
    return;
  }

  items.push({ name, amount, category });

  save();
  updateUI();
  form.reset();
};

// CHART
let chart;
function updateChart(data) {
  const ctx = document.getElementById("chart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data)
      }]
    }
  });
}

// INIT
updateUI();