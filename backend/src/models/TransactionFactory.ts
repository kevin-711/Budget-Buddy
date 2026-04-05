// backend/src/models/TransactionFactory.ts

export interface ITransactionPayload {
  name: string;
  amount: number;
  category: string;
  [key: string]: any; 
}

export class TransactionFactory {
  static createTransaction(type: 'expense' | 'subscription', payload: ITransactionPayload) {
    if (type === 'expense') {
      if (!payload.amount || payload.amount <= 0) {
        throw new Error("Expense amount must be greater than zero");
      }
      
      return {
        ...payload,
        type: 'expense',
        loggedAt: new Date()
      };
    }

    if (type === 'subscription') {
      if (!payload.billingCycle) {
        throw new Error("Subscription must have a recurrence interval");
      }
      
      return {
        ...payload,
        type: 'subscription',
        startedAt: new Date()
      };
    }

    throw new Error(`Unsupported transaction type: ${type}`);
  }
}