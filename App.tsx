import React, { useState } from 'react';
import { convertAmountToText } from './services/geminiService';
import { CurrencyType, MoneyTextResult, HistoryItem } from './types';
import { ResultCard } from './components/ResultCard';
import { HistoryList } from './components/HistoryList';
import { Calculator, ArrowRight, RefreshCw, AlertCircle, Coins } from 'lucide-react';

const App: React.FC = () => {
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<CurrencyType>(CurrencyType.VND);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<MoneyTextResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleConvert = async () => {
    if (!amount) return;
    
    // Basic validation: clean commas and spaces to check if it is a number
    const cleanAmount = amount.replace(/[,.\s]/g, '');
    if (isNaN(Number(cleanAmount))) {
        setError("Vui lòng nhập số hợp lệ / Please enter a valid number");
        return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await convertAmountToText(cleanAmount, currency);
      
      // Format the result as requested: prefix "Bằng chữ:" / "In word:" and suffix "./."
      // Clean any accidental trailing periods from API before appending
      // Explicitly remove commas as requested
      const cleanVi = data.vietnameseText.trim().replace(/\.$/, '').replace(/,/g, '');
      const cleanEn = data.englishText.trim().replace(/\.$/, '').replace(/,/g, '');

      const formattedResult: MoneyTextResult = {
        ...data,
        vietnameseText: `Bằng chữ: ${cleanVi}./.`,
        englishText: `In word: ${cleanEn}./.`
      };

      setResult(formattedResult);
      
      // Add to history
      const newHistoryItem: HistoryItem = {
        ...formattedResult,
        id: Date.now().toString(),
        currency,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 5)); // Keep last 5
    } catch (err) {
      console.error(err);
      setError("Có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại. / An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleConvert();
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setResult(item);
    setCurrency(item.currency);
    // Extract raw number roughly from formatted if needed, but here we just show the result
    // To make it editable, we'd need the raw input. 
    // For simplicity, we just display the cached result.
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-lg mb-4">
            <Coins className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-2">
            Đọc Số Tiền <span className="text-indigo-600">AI</span>
          </h1>
          <p className="text-lg text-gray-600">
            Money to Text Converter (Vietnamese & English)
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="p-8 sm:p-10">
            
            {/* Input Section */}
            <div className="space-y-6">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                  Nhập số tiền / Enter amount
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calculator className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text" // Keep text to allow commas if user types them, though we strip them
                    name="amount"
                    id="amount"
                    className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-20 py-4 sm:text-lg border-gray-300 rounded-xl"
                    placeholder="Example: 1500000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center">
                     <select
                      id="currency"
                      name="currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                      className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-0 pl-2 pr-7 border-transparent bg-transparent text-gray-500 sm:text-sm rounded-r-md font-semibold"
                    >
                      <option value={CurrencyType.VND}>VND</option>
                      <option value={CurrencyType.USD}>USD</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                onClick={handleConvert}
                disabled={loading || !amount}
                className={`w-full flex items-center justify-center py-4 border border-transparent text-base font-medium rounded-xl text-white shadow-md transition-all
                  ${loading || !amount 
                    ? 'bg-indigo-300 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
                  }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    Đang xử lý / Processing...
                  </>
                ) : (
                  <>
                    Đọc ngay / Convert
                    <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
                  </>
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Results Section */}
            {result && !loading && (
              <div className="mt-10 space-y-6 animate-fade-in">
                 <div className="text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold tracking-wide">
                        {result.formattedNumber} {currency}
                    </span>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ResultCard 
                      label="Tiếng Việt" 
                      text={result.vietnameseText} 
                      lang="vi-VN" 
                    />
                    <ResultCard 
                      label="English" 
                      text={result.englishText} 
                      lang="en-US" 
                    />
                 </div>
              </div>
            )}
          </div>
          
          {/* Decorative Bottom Bar */}
          <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 flex justify-between items-center">
             <span className="text-xs text-gray-400">Powered by Gemini 2.5 Flash</span>
             <span className="text-xs text-gray-400">V1.0.0</span>
          </div>
        </div>

        {/* History Section */}
        <HistoryList 
          history={history} 
          onClear={handleClearHistory} 
          onSelect={handleSelectHistory} 
        />

      </div>
    </div>
  );
};

export default App;