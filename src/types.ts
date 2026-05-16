export type RiskTolerance = 'low' | 'medium' | 'high';

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  riskTolerance: RiskTolerance;
  monthlyIncomeGoal?: number;
  currency: string;
  createdAt: number;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: number;
  description: string;
  type: TransactionType;
  userId: string;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: number;
  category: string;
  userId: string;
}

export interface AIInsight {
  id: string;
  content: string;
  type: 'prediction' | 'recommendation' | 'tip';
  date: number;
  userId: string;
}

export interface AIAnalysisResponse {
  summary: string;
  recommendations: string[];
  predictions: string[];
  tips: string[];
}
