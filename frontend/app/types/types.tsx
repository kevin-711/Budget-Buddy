export interface Expense {
  id: number;
  name: string;
  amount: number;
  vendor: string | null;
  category: string;
  date: string;
  userEmail: string;
}

export interface CategoryExpense {
  name: string;
  cost: number;
  date: string;
}

export interface Category {
  category: string;
  limit: number;
  expenses: CategoryExpense[];
}
