import React, { useState, useEffect } from 'react';
import { GroceryItem, CustomerOrder, Language } from './types';
import { translations, initialInventory, initialOrders } from './data';
import LanguageSelector from './components/LanguageSelector';
import InventoryManager from './components/InventoryManager';
import PosTerminal from './components/PosTerminal';
import OrderTracker from './components/OrderTracker';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AiChatBot from './components/AiChatBot';
import { 
  Store, ShoppingCart, Database, ClipboardList, 
  BarChart3, MessageSquare, AlertTriangle, ArrowRight,
  TrendingUp, Activity, ShieldCheck, Heart 
} from 'lucide-react';

export default function App() {
  // 1. Core Reactive States
  const [inventory, setInventory] = useState<GroceryItem[]>(() => {
    const saved = localStorage.getItem('vasavi_inventory');
    return saved ? JSON.parse(saved) : initialInventory;
  });

  const [orders, setOrders] = useState<CustomerOrder[]>(() => {
    const saved = localStorage.getItem('vasavi_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('vasavi_lang');
    return (saved as Language) || 'en';
  });

  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'orders' | 'analytics' | 'chat'>('pos');
  const [isOwnerMode, setOwnerMode] = useState<boolean>(false);

  // Sync to client local storage for durable mock persistence session across refreshes
  useEffect(() => {
    localStorage.setItem('vasavi_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('vasavi_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('vasavi_lang', currentLanguage);
  }, [currentLanguage]);

  // Handle language switch
  const handleLanguageChange = (lang: Language) => {
    setCurrentLanguage(lang);
  };

  // State actions
  const handleUpdateInventory = (updatedInv: GroceryItem[]) => {
    setInventory(updatedInv);
  };

  const handlePlaceOrder = (newOrder: CustomerOrder) => {
    setOrders(prev => [...prev, newOrder]);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  // Automated low-stock check aggregates
  const lowStockProductsCount = inventory.filter(item => item.stock <= item.threshold).length;
  const t = translations[currentLanguage];

  // Quick stats calculations for heading summary
  const todayStr = new Date().toISOString().split('T')[0];
  const completedTodaySales = orders
    .filter(o => o.status === 'Completed' && o.date.startsWith(todayStr))
    .reduce((sum, o) => sum + o.finalAmount, 0);

  return (
    <div id="vasavi-app-shell" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* Top Crucial automated low-stock broadcast banner */}
      {lowStockProductsCount > 0 && (
        <div id="lowstock-broadcast-ribbon" className="bg-indigo-650 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-sm z-30 tracking-wide select-none animate-pulse">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {t.lowStockAlert} {lowStockProductsCount} {t.lowStockCount}
          </span>
          <button
            onClick={() => {
              setActiveTab('inventory');
              setOwnerMode(true);
            }}
            className="underline hover:text-slate-200 font-black ml-1.5 inline-flex items-center gap-0.5"
          >
            Manage shelves now <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Masthead Header Bar */}
      <header id="vasavi-header" className="bg-slate-900 text-white shadow-md z-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:flex sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          
          {/* Logo & Slogan display */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500 rounded-xl shadow text-white flex items-center justify-center font-bold">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight font-sans">
                {t.appName}
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider flex items-center gap-1 mt-0.5">
                <span>DEVI CHOWK, RAJAHMUNDRY</span>
                <span>•</span>
                <span>GST REGISTERED</span>
              </p>
            </div>
          </div>

          {/* Controls: Language and Owner Badges */}
          <div className="flex items-center flex-wrap gap-3 justify-end">
            
            {isOwnerMode && (
              <span className="bg-indigo-600/30 text-indigo-300 text-[10px] font-bold px-2.5 py-1.5 rounded-xl border border-indigo-500/40 uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                {t.ownerModeActive}
              </span>
            )}

            <LanguageSelector 
              currentLanguage={currentLanguage} 
              onLanguageChange={handleLanguageChange} 
            />
          </div>

        </div>
      </header>

      {/* Overview stats tickers row */}
      <section id="quick-indicators-row" className="bg-white border-b border-slate-200 select-none shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-slate-500">
          
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Today's Billing: <strong className="text-slate-900 font-extrabold">₹{completedTodaySales}</strong></span>
          </div>

          <div className="flex items-center gap-2 border-l border-slate-200 pl-4 hidden sm:flex">
            <ClipboardList className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Orders booked: <strong className="text-slate-900 font-extrabold">{orders.length}</strong></span>
          </div>

          <div className="flex items-center gap-2 border-l border-slate-200 pl-4 hidden md:flex">
            <Database className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Shelved items: <strong className="text-slate-900 font-extrabold">{inventory.length}</strong></span>
          </div>

          <div className="flex items-center gap-2 sm:border-l sm:border-slate-200 pl-4 justify-end">
            <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-2.5 py-0.5 flex items-center gap-1 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Low Stock: <strong className="font-extrabold">{lowStockProductsCount} items</strong>
            </span>
          </div>

        </div>
      </section>

      {/* Main navigation tabs bar */}
      <nav id="vasavi-navigation-tabs font-sans" className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex overflow-x-auto gap-1 py-1 text-sm scrollbar-none">
            {/* Tab 1: Billing checkout */}
            <button
              id="tab-btn-pos"
              onClick={() => setActiveTab('pos')}
              className={`px-4 py-3 font-extrabold flex items-center gap-2 whitespace-nowrap border-b-2 transition ${
                activeTab === 'pos'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              {t.pos}
            </button>

            {/* Tab 2: Inventory manager */}
            <button
              id="tab-btn-inventory"
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-3 font-extrabold flex items-center gap-2 whitespace-nowrap border-b-2 transition ${
                activeTab === 'inventory'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              {t.inventory}
            </button>

            {/* Tab 3: Daily transactions logs */}
            <button
              id="tab-btn-orders"
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-3 font-extrabold flex items-center gap-2 whitespace-nowrap border-b-2 transition ${
                activeTab === 'orders'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              {t.orders}
            </button>

            {/* Tab 4: AI chatbot */}
            <button
              id="tab-btn-chat"
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-3 font-extrabold flex items-center gap-2 whitespace-nowrap border-b-2 transition ${
                activeTab === 'chat'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              {t.aiAssistant}
              <span className="bg-indigo-650 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase leading-none">
                AI
              </span>
            </button>

            {/* Tab 5: Real time analytics */}
            <button
              id="tab-btn-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-3 font-extrabold flex items-center gap-2 whitespace-nowrap border-b-2 transition ${
                activeTab === 'analytics'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              {t.analytics}
            </button>
          </div>
        </div>
      </nav>

      {/* Main active screen dashboard view frame with layout boundaries */}
      <main id="vasavi-main-stage" className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        
        {/* Animated Active Screen Renders */}
        <div className="transition-opacity duration-200">
          
          {activeTab === 'pos' && (
            <PosTerminal 
              inventory={inventory}
              translation={t}
              language={currentLanguage}
              onPlaceOrder={handlePlaceOrder}
              onUpdateInventory={handleUpdateInventory}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryManager
              inventory={inventory}
              translation={t}
              language={currentLanguage}
              isOwnerMode={isOwnerMode}
              setOwnerMode={setOwnerMode}
              onUpdateInventory={handleUpdateInventory}
            />
          )}

          {activeTab === 'orders' && (
            <OrderTracker
              orders={orders}
              translation={t}
              onCancelOrder={handleCancelOrder}
              onDeleteOrder={handleDeleteOrder}
            />
          )}

          {activeTab === 'chat' && (
            <AiChatBot
              inventory={inventory}
              translation={t}
              language={currentLanguage}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              inventory={inventory}
              orders={orders}
              translation={t}
            />
          )}

        </div>

      </main>

      {/* Ground Footer Banner */}
      <footer id="vasavi-footer" className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 mt-12 select-none md:text-sm text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <h5 className="font-extrabold text-slate-300">Sri Vasavi Kirana and General Stores</h5>
            <p className="text-[11px] text-slate-500 font-medium">Traditional neighborhood hospitality enhanced with smart digital receipt audit and full AI catalog support.</p>
          </div>
          <div className="text-center md:text-right space-y-1">
            <p className="text-[11px]">Authorized Operator Platform • Srinivas Chamarthi Controls</p>
            <p className="text-[10px] text-slate-650 flex items-center justify-center md:justify-end gap-1 font-mono">
              <span>Made for Indian Retailers with</span> <Heart className="w-3 h-3 text-red-500 fill-red-500 inline" />
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
