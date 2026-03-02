import "dotenv/config";
import { Dayjs } from "dayjs";

const api_base = "http://localhost:4000"; //change this later using dotenv instead

async function send(method: string, url: string, data?: unknown) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND}${url}`, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : null,
    credentials: "include",
    cache: "no-store",
  });

  let json = null;
  try {
    json = await res.json();
  } catch {}

  if (!res.ok) {
    throw new Error(json?.error || "Request failed");
  }

  return json;
}

export function signup(name: string, email: string, password: string, profileType: string) {
  return send("POST", "/api/signup/", {
    name,
    email,
    password,
    profileType
  });
}

export function signin(email: string, password: string) {
  return send("PUT", `/api/signin/`, { email, password });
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

export function getExpenses(startDate?: Dayjs | null, endDate?: Dayjs | null) {
  const params = new URLSearchParams();

  if (startDate) {
    params.append("start", startDate.toISOString());
  }

  if (endDate) {
    params.append("end", endDate.toISOString());
  }

  const queryString = params.toString();
  const url = queryString ? `/api/expense/?${queryString}` : `/api/expense/`;

  return send("GET", url);
}

export function deleteExpense(id: string) {
  return send("DELETE", `/api/expense/${id}/`);
}

export function getSubscriptions() {
  return send("GET", `/api/expense/subscriptions`);
}

export function getUsername() {
  return send("GET", `/api/username`);
}

export function addBudget(category: string, budget: number) {
  return send("POST", `/api/budget`, {category, budget});
}

export function editBudget(category: string, budget: number) {
  return send("PATCH", `/api/budget`, {category, budget});
}

export function getBudget() {
  return send("GET", `/api/budget`);
}
