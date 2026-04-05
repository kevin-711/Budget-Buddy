import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getDebtAdvisory } from '../src/controllers/advisoryController'; 
import { Expense } from '../src/models/Expenses';
import { Income } from '../src/models/Income';
import { Budget } from '../src/models/Budgets';

describe('advisoryController - getDebtAdvisory', () => {
  let mockReq: any;
  let mockRes: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockReq = {
      user: { email: 'test@test.com' }
    };
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return 401 if user email is missing', async () => {
    mockReq.user = undefined;
    
    await getDebtAdvisory(mockReq, mockRes);
    
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
  });

  it('should calculate funding delta and repayment scenarios correctly', async () => {
    
    const mockExpense = { amount: 8000 };
    const mockBudgetRecord = { get: (key: string) => key === 'budget' ? 1500 : null };
    const mockLoanRecord = { get: (key: string) => key === 'name' ? '[OSAP-Loan] 2026' : 4500 };
    const mockGrantRecord = { get: (key: string) => key === 'name' ? '[OSAP-Grant] 2026' : 1000 };

    const expenseSpy = vi.spyOn(Expense, 'findAll').mockResolvedValue([mockExpense] as any);
    const budgetSpy = vi.spyOn(Budget, 'findOne').mockResolvedValue(mockBudgetRecord as any);
    const incomeSpy = vi.spyOn(Income, 'findAll').mockResolvedValue([mockLoanRecord, mockGrantRecord] as any);

    await getDebtAdvisory(mockReq, mockRes);

    expect(expenseSpy).toHaveBeenCalled();
    expect(budgetSpy).toHaveBeenCalled();
    expect(incomeSpy).toHaveBeenCalled();

    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: expect.objectContaining({
        totalTuition: 8000,
        tuitionBudget: 1500,
        totalLoan: 4500,
        totalGrant: 1000,
        fundingDelta: 1000 
      })
    }));

    const responseData = mockRes.json.mock.calls[0][0].data;
    expect(responseData.scenarios).toHaveProperty('standard');
    expect(responseData.scenarios).toHaveProperty('aggressive');
    expect(responseData.scenarios.standard.months).toBe(114);
  });
});