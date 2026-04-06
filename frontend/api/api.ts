import { Dayjs } from "dayjs";

async function send(
  method: string,
  url: string,
  data?: unknown,
  isRetry = false,
) {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND || "http://localhost:4000";
  
  const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;

  const res = await fetch(fullUrl, {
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
  } catch {}

  if (res.status === 401 && !isRetry) {
    try {
      const refreshRes = await fetch(
        `${baseUrl}/api/refresh`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (refreshRes.ok) {
        return send(method, url, data, true);
      }
    } catch (e) {
      console.error("Refresh failed", e);
    }

    // window.location.href = "/";
  }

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

export function addExpense(name: string, amount: number, category: string, date: Date, isPaid: boolean = false) {
  return send("POST", `/api/expense/`, { name, amount, category, date, isPaid });
}

export function addSubscription(
  name: string,
  amount: number,
  date: Date,
  billingCycle: string,
  nextRenewalDate: Date,
) {
  return send("POST", `/api/subscription/`, {
    name,
    amount,
    date,
    billingCycle,
    nextRenewalDate,
  });
}

export function editSubscription(
  id: number,
  name: string,
  amount: number,
  date: Date,
  billingCycle: string,
  nextRenewalDate: Date,
  mode: string | null,
) {
  return send("PUT", `/api/subscription/${id}/`, {
    name,
    amount,
    date,
    billingCycle,
    nextRenewalDate,
    mode,
  });
}

export function deleteSubscription(id: string) {
  return send("DELETE", `/api/subscription/${id}/`);
}

export function getExpenses(startDate?: Dayjs | null, endDate?: Dayjs | null, page: number = 1, limit: number = 1000, filter?: string) {
  const params = new URLSearchParams();

  if (startDate) {
    params.append("start", startDate.toISOString());
  }

  if (endDate) {
    params.append("end", endDate.toISOString());
  }

  if (filter) {
    params.append("filter", filter);
  }

  params.append('page', page.toString());
  params.append('limit', limit.toString());

  const queryString = params.toString();
  const url = queryString ? `/api/expense/?${queryString}` : `/api/expense`;

  return send("GET", url);
}

export function deleteExpense(id: string) {
  return send("DELETE", `/api/expense/${id}/`);
}

export function getSubscriptions(page: number, limit: number) {
  return send("GET", `/api/subscription?page=${page}&pageSize=${limit}`);
}

export function addIncome(
  amount: number,
  name: string,
  date: string,
  isRecurring: boolean,
  frequency?: string,
) {
  return send("POST", `/api/income`, {
    amount,
    name,
    date,
    isRecurring,
    frequency,
  });
}

export function getIncome(startDate?: Dayjs | null, endDate?: Dayjs | null, page: number = 1, limit: number = 1000) {
  const params = new URLSearchParams();

  if (startDate) {
    params.append("start", startDate.toISOString());
  }

  if (endDate) {
    params.append("end", endDate.toISOString());
  }

  params.append('page', page.toString());
  params.append('limit', limit.toString());

  const queryString = params.toString();
  const url = queryString ? `/api/income/?${queryString}` : `/api/income`;
  return send(
    "GET",
    url
  );
}

export function deleteIncome(id: string) {
  return send("DELETE", `/api/income/${id}/`);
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

export function editExpense(id: string, expenseData: { name: string; amount: number; category: string; date: string; isPaid: boolean }) {
  return send("PUT", `/api/expense/${id}`, expenseData);
}

export function getAnomalousExpense() {
  return send("GET", "/api/expense/anomaly");
}

export const resendVerificationEmail = () => {
  return send("POST", "/api/user/resend-verification");
};
export function getDebtAdvisory() {
  return send("GET", "/api/advisory/summary");
}
