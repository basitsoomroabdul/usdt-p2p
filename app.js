// Connect these endpoints to your authenticated backend.
// Do not send a user ID from the browser; derive the user from the verified session.
const API = {
  summary: "/api/dashboard/summary",
  recentOrders: "/api/orders/recent?limit=5"
};
const $ = (selector) => document.querySelector(selector);
async function apiGet(url) {
  const response = await fetch(url, { credentials: "include", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}
function formatAmount(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";
}
function escapeHtml(value) {
  return String(value ?? "—").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
async function loadSummary() {
  const state = $("#data-state");
  try {
    const data = await apiGet(API.summary);
    ["totalBalance", "todayEarnings", "totalOrders", "buyOrders", "sellOrders"].forEach(key => {
      const target = document.querySelector(`[data-stat="${key}"]`);
      if (target) target.textContent = key === "totalBalance" || key === "todayEarnings" ? formatAmount(data[key]) : (data[key] ?? "—");
    });
    state.textContent = "Live account data";
    state.classList.add("is-live");
  } catch {
    state.textContent = "Waiting for secure account API";
  }
}
function normalizeStatus(status) {
  const value = String(status || "").toUpperCase();
  if (["SUCCESS", "SUCCESSFUL", "COMPLETED", "CONFIRMED", "APPROVED"].includes(value)) return ["successful", "Successful"];
  if (["FAILED", "REJECTED", "CANCELLED", "EXPIRED"].includes(value)) return ["failed", "Failed"];
  return ["pending", "Pending"];
}
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}
function renderOrders(orders) {
  if (!Array.isArray(orders) || !orders.length) {
    $("#orders-list").innerHTML = '<div class="empty-state">No recent transactions yet.</div>';
    return;
  }
  $("#orders-list").innerHTML = orders.slice(0, 5).map(order => {
    const [statusClass, statusLabel] = normalizeStatus(order.status);
    const type = String(order.type || "BUY").toUpperCase();
    return `<div class="transaction-row">
      <div><div class="order-id">${escapeHtml(order.id || order.orderId)}</div></div>
      <div class="order-type">${type === "SELL" ? "Sell USDT" : "Buy USDT"}</div>
      <div class="date">${formatDate(order.date || order.createdAt)}</div>
      <div class="amount">${formatAmount(order.amount)} USDT</div>
      <div><span class="status ${statusClass}">${statusLabel}</span></div>
    </div>`;
  }).join("");
}
async function loadRecentOrders() {
  try {
    const result = await apiGet(API.recentOrders);
    renderOrders(Array.isArray(result) ? result : result.orders);
  } catch {
    $("#orders-list").innerHTML = '<div class="empty-state">Connect the recent orders API to show your transactions.</div>';
  }
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}
$("#notify").addEventListener("click", () => showToast("Notifications will appear here."));
$("#help").addEventListener("click", () => showToast("Customer support is not connected yet."));
function updateNavigation() {
  const route = location.hash.replace("#", "") || "home";
  document.querySelectorAll("[data-route]").forEach(link => link.classList.toggle("active", link.dataset.route === route));
}
window.addEventListener("hashchange", updateNavigation);
updateNavigation();
loadSummary();
loadRecentOrders();
