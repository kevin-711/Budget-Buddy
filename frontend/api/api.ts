import "dotenv/config";
import { Dayjs } from "dayjs";

async function send(method: string, url: string, data?: unknown) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: data ? JSON.stringify(data) : null,
    credentials: "include",
    cache: "no-store",
  });
  let json: any = null;

  try {
    json = await res.json();
  } 
  catch {}

  if (!res.ok) {
    if (json?.error) {
      console.log(json.error);
      throw new Error(json.error);
    }
    throw new Error("Request failed");
  }
  return json;
}

export function signup(
  name: string,
  email: string,
  password: string,
  profileType: string,
) {
  return send("POST", "/api/signup/", {
    name,
    email,
    password,
    profileType,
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

export function getSubscriptions(page: number, limit: number) {
  return send(
    "GET",
    `/api/expense/subscriptions?page=${page}&pageSize=${limit}`,
  );
}

export function getUser() {
  return send("GET", "/api/user");
}

export function updateProfileType(profileType: string) {
  return send("PUT", "/api/user/profile-type", { profileType });
}

export function addBudget(category: string, budget: number) {
  return send("POST", `/api/budget`, { category, budget });
}

export function editBudget(category: string, budget: number) {
  return send("PATCH", `/api/budget`, { category, budget });
}

export function deleteBudget(category: string) {
  return send("DELETE", `/api/budget`, { category });
}

export function getBudget() {
  return send("GET", `/api/budget`);
}

export const editExpense = async (id: string, expenseData: {
  name: string;
  amount: number;
  category: string;
  date: string;
}) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND}/api/expense/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    // Ensure credentials (cookies) are sent for the isAuthenticated middleware
    credentials: 'include', 
    body: JSON.stringify(expenseData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to edit expense');
  }

  return response.json();
};
