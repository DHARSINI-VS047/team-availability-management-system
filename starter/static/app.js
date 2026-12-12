// Team Availability Tracker frontend.
// All changes are confirmed by the Flask API before the saved UI state is updated.

async function api(method, url, body) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: { error: "Cannot reach the server. Check your connection and try again." }
    };
  }
}

function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") {
    return Object.values(data.errors).join(" ");
  }
  return "Something went wrong. Please try again.";
}

const grid = document.getElementById("members");
const message = document.getElementById("message");
const availableCount = document.getElementById("available-count");
const totalCount = document.getElementById("total-count");

let members = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? "error" : "success";
}

function updateCount() {
  const available = members.filter(member => member.available === true).length;
  availableCount.textContent = available;
  totalCount.textContent = members.length;
}

function makeCard(member) {
  const card = document.createElement("article");
  card.className = `card ${member.available ? "on" : "off"}`;
  card.dataset.memberId = member.id;

  const heading = document.createElement("h2");
  heading.textContent = member.name;

  const role = document.createElement("p");
  role.textContent = member.role;

  const status = document.createElement("p");
  status.className = "member-status";
  status.textContent = member.available ? "Currently available" : "Currently unavailable";

  const label = document.createElement("label");
  label.className = "switch-row";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.setAttribute("role", "switch");
  checkbox.checked = member.available;
  checkbox.setAttribute(
    "aria-label",
    `Set ${member.name} as available`
  );

  const switchText = document.createElement("span");
  switchText.textContent = "Available";

  checkbox.addEventListener("change", () => {
    toggle(member.id, checkbox, card, status);
  });

  label.append(checkbox, switchText);
  card.append(heading, role, status, label);

  return card;
}

function render() {
  grid.replaceChildren(...members.map(makeCard));
  updateCount();
}

async function toggle(id, checkbox, card, statusElement) {
  const requestedValue = checkbox.checked;
  const previousMember = members.find(member => member.id === id);

  checkbox.disabled = true;
  card.classList.add("pending");
  showMessage("Saving availability…");

  const result = await api("PATCH", `/members/${id}`, {
    available: requestedValue
  });

  if (result.ok && result.data && typeof result.data.available === "boolean") {
    const index = members.findIndex(member => member.id === id);
    if (index !== -1) {
      // Use the server-confirmed member, not the requested value.
      members[index] = result.data;
    }

    checkbox.checked = result.data.available;
    card.classList.toggle("on", result.data.available);
    card.classList.toggle("off", !result.data.available);
    statusElement.textContent = result.data.available
      ? "Currently available"
      : "Currently unavailable";

    updateCount();
    showMessage(`${result.data.name}'s availability was saved.`);
  } else {
    // Restore the last saved state when the server rejects or cannot save.
    checkbox.checked = previousMember ? previousMember.available : !requestedValue;
    card.classList.toggle("on", checkbox.checked);
    card.classList.toggle("off", !checkbox.checked);
    statusElement.textContent = checkbox.checked
      ? "Currently available"
      : "Currently unavailable";

    showMessage(errorText(result.data), true);
  }

  card.classList.remove("pending");
  checkbox.disabled = false;
}

async function loadMembers() {
  grid.setAttribute("aria-busy", "true");
  showMessage("Loading team members…");

  const result = await api("GET", "/members");

  if (result.ok && Array.isArray(result.data)) {
    members = result.data;
    render();
    showMessage("Team members loaded. Changes are saved to the database.");
  } else {
    showMessage(errorText(result.data), true);
  }

  grid.setAttribute("aria-busy", "false");
}

loadMembers();
