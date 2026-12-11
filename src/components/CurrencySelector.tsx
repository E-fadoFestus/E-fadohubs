import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Check, ChevronDown, Search } from 'lucide-react';
import { useCurrency } from '../lib/CurrencyContext';
import { CURRENCIES, Currency } from '../constants/currencies';

export const CurrencySelector: React.FC<{ allowedCodes?: string[] }> = ({ allowedCodes }) => {
  const { selectedCurrency, setCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleToggle = () => {
    if (!isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setAlignLeft(rect.left < window.innerWidth / 2);
    }
    setIsOpen((prev) => !prev);
  };

  const pool = allowedCodes && allowedCodes.length > 0
    ? CURRENCIES.filter(c => allowedCodes.includes(c.code))
    : CURRENCIES;

  const displayCurrency = allowedCodes && allowedCodes.length > 0 && !allowedCodes.includes(selectedCurrency.code)
    ? (pool.find(c => c.code === 'NGN') || pool[0] || selectedCurrency)
    : selectedCurrency;

  const filteredCurrencies = pool.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label="Select Currency"
        className="relative z-10 pointer-events-auto flex items-center gap-2 px-3 py-1.5 min-h-[36px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-all text-sm font-bold border border-indigo-100 cursor-pointer"
      >
        <Globe className="w-4 h-4 shrink-0" />
        <span>{displayCurrency.code}</span>
        <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className={`absolute ${alignLeft ? 'left-0' : 'right-0'} mt-2 w-[min(18rem,calc(100vw-1.5rem))] bg-white rounded-xl shadow-2xl border border-gray-200 z-[120] overflow-hidden flex flex-col max-h-[65vh] sm:max-h-[400px]`}
          >
            <div className="p-3 border-b border-gray-100 flex items-center gap-2 bg-white">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input 
                type="text"
                placeholder="Search currency..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm text-gray-900 outline-none bg-transparent"
              />
            </div>
            
            <div className="overflow-y-auto overflow-x-hidden flex-1 no-scrollbar">
              {filteredCurrencies.map((currency) => (
                <button
                  type="button"
                  key={currency.code}
                  onClick={() => {
                    setCurrency(currency.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-3 text-left hover:bg-indigo-50 transition-colors cursor-pointer ${
                    selectedCurrency.code === currency.code ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className="flex flex-col">
                    <span className={`text-sm font-bold ${selectedCurrency.code === currency.code ? 'text-indigo-600' : 'text-gray-900'}`}>
                      {currency.code} - {currency.symbol}
                    </span>
                    <span className="text-xs text-gray-500">{currency.name}</span>
                  </div>
                  {selectedCurrency.code === currency.code && (
                    <Check className="w-4 h-4 text-indigo-600 shrink-0" />
                  )}
                </button>
              ))}
              {filteredCurrencies.length === 0 && (
                <div className="p-8 text-center text-gray-400 text-sm">
                  No currencies found.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
