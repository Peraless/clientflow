const stages = [
  { id: "lead", title: "Leads" },
  { id: "proposal", title: "Propuesta" },
  { id: "won", title: "Cierre" }
];

const seedDeals = [
  { id: crypto.randomUUID(), client: "North Studio", amount: 12600, stage: "lead" },
  { id: crypto.randomUUID(), client: "Casa Marea", amount: 8200, stage: "proposal" },
  { id: crypto.randomUUID(), client: "Luma Labs", amount: 15400, stage: "won" },
  { id: crypto.randomUUID(), client: "Verde Market", amount: 9600, stage: "proposal" }
];

let deals = JSON.parse(localStorage.getItem("clientflow-deals")) || seedDeals;

const board = document.querySelector("#board");
const formatter = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

function saveDeals() {
  localStorage.setItem("clientflow-deals", JSON.stringify(deals));
}

function render() {
  board.innerHTML = stages.map((stage) => {
    const stageDeals = deals.filter((deal) => deal.stage === stage.id);
    return `
      <article class="column">
        <h2>${stage.title}<span>${stageDeals.length}</span></h2>
        ${stageDeals.map((deal) => `
          <div class="deal">
            <strong>${deal.client}</strong>
            <small>${formatter.format(deal.amount)}</small>
            <div class="deal-actions">
              <button data-move="${deal.id}" data-direction="-1">←</button>
              <button data-move="${deal.id}" data-direction="1">Avanzar →</button>
              <button data-delete="${deal.id}">Eliminar</button>
            </div>
          </div>
        `).join("")}
      </article>
    `;
  }).join("");

  document.querySelector("#totalDeals").textContent = deals.length;
  document.querySelector("#pipelineValue").textContent = formatter.format(deals.reduce((sum, deal) => sum + Number(deal.amount), 0));
  document.querySelector("#closeRate").textContent = `${Math.round((deals.filter((deal) => deal.stage === "won").length / Math.max(deals.length, 1)) * 100)}%`;
}

document.querySelector("#dealForm").addEventListener("submit", (event) => {
  event.preventDefault();
  deals.unshift({
    id: crypto.randomUUID(),
    client: document.querySelector("#clientInput").value.trim(),
    amount: Number(document.querySelector("#amountInput").value),
    stage: document.querySelector("#stageInput").value
  });
  event.target.reset();
  saveDeals();
  render();
});

board.addEventListener("click", (event) => {
  const moveId = event.target.dataset.move;
  const deleteId = event.target.dataset.delete;

  if (deleteId) {
    deals = deals.filter((deal) => deal.id !== deleteId);
  }

  if (moveId) {
    const deal = deals.find((item) => item.id === moveId);
    const currentIndex = stages.findIndex((stage) => stage.id === deal.stage);
    const nextIndex = Math.min(Math.max(currentIndex + Number(event.target.dataset.direction), 0), stages.length - 1);
    deal.stage = stages[nextIndex].id;
  }

  saveDeals();
  render();
});

render();
