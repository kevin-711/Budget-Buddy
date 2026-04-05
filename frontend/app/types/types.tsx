export interface Expense {
  id: number;
  name: string;
  amount: number;
  vendor: string | null;
  category: string;
  date: string;
  userEmail: string;
  isPaid: boolean;
}

export interface Sub {
  id: number;
  name: string;
  amount: number;
  vendor: string | null;
  date: Date;
  billingCycle: string;
  nextRenewalDate: Date;
  userEmail: string;
}

export interface IncomeProps {
  id: number;
  amount: number;
  name: string;
  date: string;
  isRecurring: boolean;
  frequency?: string;
  userEmail: string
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

export interface BudgetProps {
  email: string;
  category: string;
  budget: number;
  spent: number;
  exceeded: boolean;
}

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transportation",
  "Rent",
  "Tuition",
  "Utilities",
  "Entertainment",
  "Subscription",
  "Shopping",
  "Healthcare",
  "Other",
]

export interface RepaymentScenario {
  monthlyPayment: number;
  months: number;
  totalInterest: number;
}

export interface AdvisoryScenarios {
  standard: RepaymentScenario;
  aggressive: RepaymentScenario;
}

export interface AdvisorySummary {
  totalTuition: number;
  totalLoan: number;
  tuitionBudget: number;
  totalGrant: number;
  fundingDelta: number;
  scenarios: AdvisoryScenarios;
}

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];