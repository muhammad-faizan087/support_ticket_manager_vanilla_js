# TicketDesk - Support Ticket Management

A lightweight, single-page support ticket management application built with **Vanilla JavaScript**, **HTML5**, and **CSS3**. TicketDesk allows users to create, view, edit, delete, filter, sort, and track support tickets directly in the browser—with full client-side persistence via `localStorage` and zero external dependencies.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
  - [Data Structure & State Management](#data-structure--state-management)
  - [UI Layout (`index.html` & `style.css`)](#ui-layout-indexhtml--stylecss)
  - [Core Logic (`script.js`)](#core-logic-scriptjs)
- [Getting Started](#getting-started)
- [Future Improvements](#future-improvements)

---

## Features

- **Real-Time Dashboard Statistics**  
  Displays live counts for **Total**, **Open**, **In-Progress**, and **Resolved** tickets at the top of the page.
- **Full CRUD Ticket Management**
  - **Create:** Submit new tickets with a Title, Description, Category (`Technical_Issue`, `Billing`, `Account`, `General_Inquiry`), and Priority (`Low`, `Medium`, `High`).
  - **Read:** View all tickets in a clean, scrollable table with unique 8-character IDs and formatted creation dates.
  - **Update:** Reuse the creation form to edit existing tickets (with a **Cancel** button to exit edit mode), or update a ticket's status directly from the table row dropdown.
  - **Delete:** Remove tickets with a confirmation prompt. Deleting a ticket currently being edited automatically resets the form.
- **Priority Filtering**  
  Filter the ticket table to show **Low**, **Medium**, **High**, or **All** priority tickets without modifying the underlying dataset.
- **Priority Sorting**  
  Sort the displayed tickets so your chosen priority (**Low**, **Medium**, or **High**) appears at the top of the list. Filtering and sorting work together seamlessly.
- **Dynamic Time Metrics**
  - **Approximate Time to Resolve All Tickets:** Calculates total estimated resolution time based on a user-editable minutes-per-ticket input (defaults to `2` mins).
  - **Recently Created Tickets:** Tracks how many tickets were created within a user-editable time window in minutes (defaults to `15` mins).
- **Persistent Storage (`localStorage`)**  
  All ticket data is automatically saved to and loaded from the browser's `localStorage` under the `"tickets"` key, with `try...catch` error handling.

---

## Tech Stack

- **HTML5** — Semantic structure (`<header>`, `<main>`, `<section>`, `<form>`, `<table>`).
- **CSS3** — Minimal, border-based two-column Flexbox layout locked to the viewport (`100vh`) with an independently scrollable ticket table.
- **Vanilla JavaScript (ES6+)** — DOM manipulation, event delegation, array methods (`.filter()`, `.find()`, `.sort()`, `.forEach()`), `crypto.randomUUID()`, `Date` API, and Web Storage API (`localStorage`).

---

## Project Structure

```text
support-ticket-manager/
├── index.html      # Single-page markup and element structure
├── style.css       # Minimalist layout-focused Flexbox and table styles
├── script.js       # State management, CRUD, filtering, sorting, and persistence
└── README.md       # Project documentation
```

---

## How It Works

### Data Structure & State Management

The application uses a single central `tickets` array as the **source of truth**, paired with three lightweight UI state variables:

- `tickets` — Array of ticket objects loaded from `localStorage`.
- `editingTicketId` — Stores the ID of the ticket currently being edited (`null` when creating a new ticket).
- `currentPriority` — Active priority filter (`"All"`, `"Low"`, `"Medium"`, or `"High"`).
- `currentSort` — Active priority sort order (`null`, `"Low"`, `"Medium"`, or `"High"`).

Each ticket object follows this shape:

```javascript
{
  id: "7cfd5c6c",                  // First 8 characters of crypto.randomUUID()
  title: "Login issue",            // Trimmed text input
  description: "Cannot reset...",  // Trimmed textarea input
  category: "Account",             // Selected category value
  priority: "Medium",              // "Low" | "Medium" | "High"
  status: "Open",                  // "Open" | "In Progress" | "Resolved"
  date: "2026-12-24T07:28:51.703Z" // Full ISO timestamp
}
```

> **Note on Dates:** `ticket.date` is stored as a full ISO timestamp so the "Recent tickets" time-window calculation works accurately. When rendering the table, it is formatted for readability using `new Date(ticket.date).toLocaleDateString()`.

---

### UI Layout (`index.html` & `style.css`)

- **Full-Viewport Single Page:** `.page` uses `height: 100vh` and `overflow: hidden` so the header and form stay anchored while only the ticket table scrolls.
- **Top Header & Dashboard:** Full-width title bar with 4 equal-width stat boxes (`flex: 1`) styled in high-contrast black and white.
- **Two-Column Workspace (`.main-layout`):**
  - **Left Panel (`.form-panel` — `32%` width):** Contains the Priority Sort controls, Dynamic Time Metrics inputs, and the Create/Edit Ticket form.
  - **Right Panel (`.content-panel` — remaining width via `flex: 1`):** Contains the Priority Filter bar and the scrollable **All Tickets** table (`.overflow` with `overflow-y: auto` and `min-height: 0`).
- **Fixed Table Layout:** Uses `table-layout: fixed` with explicit column widths (`.col-id` through `.col-actions`) and `overflow-wrap: break-word` so long descriptions never break the table layout.

---

### Core Logic (`script.js`)

| Function / Handler                          | Responsibility                                                                                                                                                                                              |
| :------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `saveTickets()` / `loadTickets()`           | Reads and writes the `tickets` array as JSON in `localStorage` with `try...catch` guards.                                                                                                                   |
| `updateDashboardStats()`                    | Computes and renders `Total`, `Open`, `In Progress`, and `Resolved` counts from `tickets`.                                                                                                                  |
| `updateTimeMetrics()`                       | Calculates total estimated resolution time and counts tickets created within the last _X_ minutes using `Date.now() - windowMins * 60 * 1000`.                                                              |
| `renderTickets()`                           | Applies `currentPriority` filtering and `currentSort` ranking (using a non-mutating copy `[...filteredTickets].sort(...)`), then rebuilds the `<tbody>` rows with status dropdowns and Edit/Delete buttons. |
| `startEditing(ticketId)`                    | Populates the form with the selected ticket's data, switches the heading and submit button to edit mode, and reveals the **Cancel** button.                                                                 |
| `resetFormState()`                          | Clears the form, resets `editingTicketId` to `null`, hides the **Cancel** button, and restores "Create" mode.                                                                                               |
| `deleteTicket(ticketId)`                    | Confirms deletion, removes the ticket from `tickets`, saves to `localStorage`, resets the form if the deleted ticket was being edited, and refreshes the table, stats, and metrics.                         |
| `ticket_form` `submit` listener             | Validates non-empty fields, then either updates the existing ticket (`editingTicketId`) or pushes a new ticket, persisting and re-rendering the UI.                                                         |
| `filter_section` & `sort_section` listeners | Use **event delegation** to update `currentPriority` or `currentSort` and call `renderTickets()`.                                                                                                           |

---

## Getting Started

No build tools, package managers, or backend servers are required.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```
2. **Run the app:**
   - Open `index.html` directly in your browser, **or**
   - Use the **Live Server** extension in VS Code for automatic reloads while developing.

---

## Future Improvements

- Add a **search bar** to filter tickets by `title` and `description`.
- Add **Status** and **Category** filter dropdowns.
- Option to calculate "Approx. time to resolve" using only **unresolved** (`Open` / `In Progress`) tickets.
- Add an **empty state message** when no tickets exist or match the active filter.
- Export/import ticket data as JSON.
