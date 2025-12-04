export enum CurrencyType {
  VND = 'VND',
  USD = 'USD'
}

export interface MoneyTextResult {
  formattedNumber: string;
  vietnameseText: string;
  englishText: string;
}

export interface HistoryItem extends MoneyTextResult {
  id: string;
  currency: CurrencyType;
  timestamp: number;
}