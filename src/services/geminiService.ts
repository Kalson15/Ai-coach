import { Transaction, Goal, RiskTolerance, AIAnalysisResponse } from "../types";

export const geminiService = {
  async analyzeSpending(
    transactions: Transaction[],
    userGoals: Goal[],
    riskTolerance: RiskTolerance
  ): Promise<AIAnalysisResponse> {
    const response = await fetch("/api/ai/analyze-spending", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactions, userGoals, riskTolerance }),
    });
    if (!response.ok) throw new Error("Failed to analyze spending");
    return response.json();
  },

  async assessRisk(surveyAnswers: any): Promise<{ tolerance: RiskTolerance; strategies: string[] }> {
    const response = await fetch("/api/ai/risk-assessment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ surveyAnswers }),
    });
    if (!response.ok) throw new Error("Failed to assess risk");
    return response.json();
  },
};
