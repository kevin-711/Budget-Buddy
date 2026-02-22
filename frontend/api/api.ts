import "dotenv/config";

const api_base = "http://localhost:4000"; //change this later using dotenv instead

async function send(method: string, url: string, data?: unknown) {
  url = `${api_base}${url}`;
  const res = await fetch(`${url}`, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : null,
    credentials: "include",
  });
  const json = await res.json();
  if (res.status != 200) {
    throw json;
  }
  return json;
}

export function signup(name: string, email: string, password: string) {
  return send("POST", "/api/signup/", {
    name,
    email,
    password,
  });
}

export function signin(email: string, password: string) {
  return send("POST", `/api/signin/`, { email, password });
}

export function signout() {
  return send("GET", `/api/signout/`);
}

export function addExpense(
  name: string,
  amount: number,
  category: string,
  date: Date,
) {
  return send("POST", `/api/expense/`, { name, amount, category, date });
}

export function getExpenses() {
  return send("GET", `/api/expense/`);
}

export function deleteExpense(id: string) {
  return send("DELETE", `/api/expense/${id}/`);
}

export function getSubscriptions() {
  return send("GET", `/api/expense/subscriptions`);
}

export function getUsername() {
  return send("GET", `/api/user/username`);
}
