const STORAGE_KEY = "tickets";

const saveTickets = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch (error) {
    console.error("Failed to save tickets to localStorage:", error);
  }
};

const loadTickets = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Failed to load tickets from localStorage:", error);
    return [];
  }
};

let tickets = loadTickets();
let editingTicketId = null;
let currentPriority = "All";

const total_element = document.getElementById("total-count");
const open_element = document.getElementById("open-count");
const in_progress_element = document.getElementById("in-progress-count");
const resolved_element = document.getElementById("resolved-count");

const form_heading = document.querySelector("#form-heading");
const ticket_form = document.querySelector("#ticket-form");
const ticket_title = document.querySelector("#ticket-title");
const ticket_description = document.querySelector("#ticket-description");
const ticket_category = document.querySelector("#ticket-category");
const ticket_priority = document.querySelector("#ticket-priority");
const submit_btn = document.querySelector("#submit-btn");
const cancel_edit_btn = document.querySelector("#cancel-edit-btn");

const tickets_list = document.querySelector("#tickets-list-body");
const tickets_heading = document.getElementById("tickets-list-heading");
const filter_section = document.getElementById("filter-tickets");

const resolveMinsInput = document.querySelector("#resolve-mins-input");
const recentMinsInput = document.querySelector("#recent-mins-input");
const timeEl = document.querySelector("#time-to-resolve");
const recentTicketsEl = document.querySelector("#recent-tickets");

const updateDashboardStats = () => {
  const total = tickets.length;
  const open = tickets.filter((ticket) => ticket.status === "Open").length;
  const in_progress = tickets.filter(
    (ticket) => ticket.status === "In Progress",
  ).length;
  const resolved = tickets.filter(
    (ticket) => ticket.status === "Resolved",
  ).length;

  total_element.textContent = total;
  open_element.textContent = open;
  in_progress_element.textContent = in_progress;
  resolved_element.textContent = resolved;
};

const updateTimeMetrics = () => {
  const minsPerTicket = Math.max(0, Number(resolveMinsInput.value) || 0);
  const totalResolveTime = minsPerTicket * tickets.length;
  timeEl.textContent = `${totalResolveTime} mins`;

  const windowMins = Math.max(1, Number(recentMinsInput.value) || 1);
  const cutoffTime = Date.now() - windowMins * 60 * 1000;

  const recentCount = tickets.filter((ticket) => {
    const ticketTime = new Date(ticket.date).getTime();
    return ticketTime >= cutoffTime;
  }).length;

  recentTicketsEl.textContent = `${recentCount} ${
    recentCount === 1 ? "ticket" : "tickets"
  }`;
};

const renderTickets = () => {
  tickets_list.innerHTML = "";

  const filteredTickets =
    currentPriority === "All"
      ? tickets
      : tickets.filter((ticket) => ticket.priority === currentPriority);

  const priorityOrders = {
    Low: { Low: 1, Medium: 2, High: 3 },
    Medium: { Medium: 1, High: 2, Low: 3 },
    High: { High: 1, Medium: 2, Low: 3 },
  };

  const displayTickets = currentSort
    ? [...filteredTickets].sort(
        (a, b) =>
          priorityOrders[currentSort][a.priority] -
          priorityOrders[currentSort][b.priority],
      )
    : filteredTickets;

  displayTickets.forEach((ticket) => {
    const row = document.createElement("tr");

    const id_el = document.createElement("td");
    const title_el = document.createElement("td");
    const description_el = document.createElement("td");
    const category_el = document.createElement("td");
    const priority_el = document.createElement("td");
    const status_el = document.createElement("td");
    const date_el = document.createElement("td");
    const actions_el = document.createElement("td");

    id_el.textContent = ticket.id;
    title_el.textContent = ticket.title;
    description_el.textContent = ticket.description;
    category_el.textContent = ticket.category;
    priority_el.textContent = ticket.priority;
    date_el.textContent = new Date(ticket.date).toLocaleDateString();

    const status_select = document.createElement("select");
    ["Open", "In Progress", "Resolved"].forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      if (ticket.status === status) {
        option.selected = true;
      }
      status_select.append(option);
    });
    status_select.addEventListener("change", (event) => {
      ticket.status = event.target.value;
      saveTickets();
      updateDashboardStats();
    });
    status_el.append(status_select);

    const edit_bt = document.createElement("button");
    edit_bt.textContent = "Edit";
    edit_bt.addEventListener("click", () => startEditing(ticket.id));

    const dlt_bt = document.createElement("button");
    dlt_bt.textContent = "Delete";
    dlt_bt.addEventListener("click", () => deleteTicket(ticket.id));

    actions_el.append(edit_bt, " ", dlt_bt);

    const cells = [
      id_el,
      title_el,
      description_el,
      category_el,
      priority_el,
      status_el,
      date_el,
      actions_el,
    ];

    cells.forEach((cell) => {
      cell.style.overflowWrap = "break-word";
      cell.style.verticalAlign = "top";
    });

    row.append(...cells);
    tickets_list.append(row);
  });
};

const resetFormState = () => {
  editingTicketId = null;
  form_heading.textContent = "Create a ticket";
  submit_btn.textContent = "Create";
  cancel_edit_btn.style.display = "none";
  ticket_form.reset();
};

const startEditing = (ticketId) => {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) return;

  ticket_title.value = ticket.title;
  ticket_description.value = ticket.description;
  ticket_category.value = ticket.category;
  ticket_priority.value = ticket.priority;

  editingTicketId = ticket.id;
  form_heading.textContent = `Edit Ticket (${ticket.id})`;
  submit_btn.textContent = "Save Changes";
  cancel_edit_btn.style.display = "inline-block";
  ticket_form.scrollIntoView({ behavior: "smooth" });
};

const deleteTicket = (ticketId) => {
  const confirmed = confirm("Are you sure you want to delete this ticket?");
  if (!confirmed) return;

  tickets = tickets.filter((ticket) => ticket.id !== ticketId);
  saveTickets();

  if (editingTicketId === ticketId) {
    resetFormState();
  }

  renderTickets();
  updateDashboardStats();
  updateTimeMetrics();
};

cancel_edit_btn.addEventListener("click", resetFormState);

ticket_form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = ticket_title.value.trim();
  const description = ticket_description.value.trim();
  const category = ticket_category.value;
  const priority = ticket_priority.value;

  if (
    title === "" ||
    description === "" ||
    category === "" ||
    priority === ""
  ) {
    alert("Please provide all fields data");
    return;
  }

  if (editingTicketId) {
    const ticket = tickets.find((t) => t.id === editingTicketId);
    if (ticket) {
      ticket.title = title;
      ticket.description = description;
      ticket.category = category;
      ticket.priority = priority;
    }
  } else {
    const newTicket = {
      id: crypto.randomUUID().slice(0, 8),
      title,
      description,
      category,
      priority,
      status: "Open",
      date: new Date().toISOString(),
    };
    tickets.push(newTicket);
  }

  saveTickets();
  resetFormState();
  renderTickets();
  updateDashboardStats();
  updateTimeMetrics();
});

filter_section.addEventListener("click", (e) => {
  if (e.target.id === "low_bt") {
    currentPriority = "Low";
  } else if (e.target.id === "medium_bt") {
    currentPriority = "Medium";
  } else if (e.target.id === "high_bt") {
    currentPriority = "High";
  } else if (e.target.id === "all_bt") {
    currentPriority = "All";
  } else {
    return;
  }

  renderTickets();
});

resolveMinsInput.addEventListener("input", updateTimeMetrics);
recentMinsInput.addEventListener("input", updateTimeMetrics);

document.addEventListener("DOMContentLoaded", () => {
  renderTickets();
  updateDashboardStats();
  updateTimeMetrics();
});

let currentSort = null;
const sort_section = document.getElementById("sort-tickets");

sort_section.addEventListener("click", (e) => {
  if (e.target.id === "sort_low_bt") {
    currentSort = "Low";
  } else if (e.target.id === "sort_medium_bt") {
    currentSort = "Medium";
  } else if (e.target.id === "sort_high_bt") {
    currentSort = "High";
  } else {
    return;
  }

  renderTickets();
});
