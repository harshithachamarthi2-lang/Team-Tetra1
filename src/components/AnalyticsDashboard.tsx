import React from 'react';
import { GroceryItem, CustomerOrder, TranslationDict } from '../types';
import { 
  TrendingUp, ShoppingBag, AlertTriangle, CheckCircle2, 
  DollarSign, BarChart2, Star, Percent 
} from 'lucide-react';

interface AnalyticsDashboardProps {
  inventory: GroceryItem[];
  orders: CustomerOrder[];
  translation: TranslationDict;
}

export default function AnalyticsDashboard({
  inventory,
  orders,
  translation
}: AnalyticsDashboardProps) {

  const completedOrders = orders.filter(o => o.status === 'Completed');
  
  // 1. Core aggregates
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  
  // Calculate today's revenue specifically
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysOrders = completedOrders.filter(o => o.date.startsWith(todayStr));
  const todaysRevenue = todaysOrders.reduce((sum, o) => sum + o.finalAmount, 0);

  const totalInvoices = orders.length;
  const activeProducts = inventory.length;
  const criticalStockCount = inventory.filter(item => item.stock <= item.threshold).length;

  // 2. Day-by-Day Revenue trend grouping
  const salesByDate: Record<string, number> = {};
  
  completedOrders.forEach(o => {
    const rawDate = o.date.split('T')[0];
    // Give simpler label
    const dateLabel = new Date(rawDate).toLocaleDateString([], { month: 'short', day: 'numeric' });
    salesByDate[dateLabel] = (salesByDate[dateLabel] || 0) + o.finalAmount;
  });

  const trendData = Object.entries(salesByDate).map(([date, amount]) => ({ date, amount }));
  // Sort chronologically if possible (simple reverse for natural order)
  const maxTrendAmount = trendData.length > 0 ? Math.max(...trendData.map(d => d.amount)) : 100;

  // 3. Category distribution (sales by category)
  const categorySalesRecord: Record<string, number> = {};
  
  completedOrders.forEach(order => {
    order.items.forEach(it => {
      // Find category of item from current catalog or default to generic
      const category = inventory.find(inv => inv.id === it.itemId)?.category || "Snacks & Packaged Foods";
      categorySalesRecord[category] = (categorySalesRecord[category] || 0) + it.total;
    });
  });

  const maxCategoryAmount = Object.values(categorySalesRecord).length > 0 ? Math.max(...Object.values(categorySalesRecord)) : 100;
  const sortedCategorySales = Object.entries(categorySalesRecord)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const totalItemCategorySales = sortedCategorySales.reduce((sum, c) => sum + c.amount, 0) || 1;

  return (
    <div id="analytics-grid-layout" className="space-y-6">
      
      {/* Aggregates Cards Dashboard */}
      <div id="analytics-statistics-cards" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Statistics Card 1: Today's Revenue */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1.5 hover:shadow-md transition">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">{translation.todaysRevenue}</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">₹{todaysRevenue}</p>
          <p className="text-[10px] text-slate-400 font-medium font-sans">Collected from {todaysOrders.length} billing orders checkout today.</p>
        </div>

        {/* Statistics Card 2: Cumulative All Time Revenue */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1.5 hover:shadow-md transition">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Cumulated Gross Revenue</span>
            <div className="p-2 rounded-xl bg-violet-50 text-violet-650">
              <Star className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">₹{totalRevenue}</p>
          <p className="text-[10px] text-slate-450 font-medium">Summed over historical active logs.</p>
        </div>

        {/* Statistics Card 3: Stock status alerts */}
        <div className={`border rounded-2xl p-5 shadow-xs space-y-1.5 hover:shadow-md transition ${
          criticalStockCount > 0 
            ? 'bg-amber-50/20 border-amber-300' 
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex justify-between items-center text-slate-405">
            <span className="text-xs font-bold uppercase tracking-wider">{translation.lowStockItems}</span>
            <div className={`p-2 rounded-xl ${
              criticalStockCount > 0 ? 'bg-amber-100 text-amber-805' : 'bg-emerald-50 text-emerald-700'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className={`text-2xl font-black font-sans ${criticalStockCount > 0 ? 'text-amber-700' : 'text-emerald-750'}`}>
            {criticalStockCount} <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block sm:inline">alerts</span>
          </p>
          <p className="text-[10px] text-slate-500 font-medium">
            {criticalStockCount > 0 
              ? `${criticalStockCount} items running out of shelves.` 
              : 'All cereals & groceries fully stocked.'}
          </p>
        </div>

        {/* Statistics Card 4: Store Activity scale */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-1.5 hover:shadow-md transition">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">{translation.activeItems}</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-700">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{activeProducts}</p>
          <p className="text-[10px] text-slate-450 font-medium">Distinct grocery barcodes active.</p>
        </div>

      </div>

      {/* Visual Analytics Charts Section (Custom responsive SVGs that compile flawless) */}
      <div id="analytics-visualizations" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Trend Area visualizer */}
        <div className="col-span-1 lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <BarChart2 className="w-5 h-5 text-indigo-650" />
              {translation.revenueByDay}
            </h3>
            <p className="text-xs text-slate-400">Financial day-over-day tracking charts in real-time</p>
          </div>

          {/* SVG Line / Bar Graphic representation */}
          <div className="relative pt-4">
            {trendData.length > 0 ? (
              <div className="w-full space-y-3">
                
                {/* SVG Visual Bar Line Grid */}
                <div className="h-44 w-full flex items-end justify-between gap-4 border-b border-slate-200 pb-2 pt-2">
                  {trendData.map((data, index) => {
                    const percentageHeight = Math.max(10, (data.amount / maxTrendAmount) * 100);
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center group relative cursor-help">
                        {/* Hover Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-slate-900 text-white text-[10.5px] px-2.5 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono">
                          <span className="font-bold">₹{data.amount}</span>
                        </div>
                        
                        {/* Custom Animated Bar */}
                        <div 
                          style={{ height: `${percentageHeight}%` }}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 rounded-t-lg transition-all duration-300 relative overflow-hidden shadow-xs"
                        >
                          {/* Inner glass accent */}
                          <div className="absolute inset-y-0 left-0 w-1/3 bg-white/10" />
                        </div>
                        
                        {/* Date label */}
                        <span className="text-[10px] text-slate-400 font-bold block mt-2 whitespace-nowrap font-mono">
                          {data.date}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>Lowest Day</span>
                  <span>Highest Volume: ₹{maxTrendAmount}</span>
                </div>

              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                Book standard customer orders first to feed historical trends.
              </div>
            )}
          </div>
        </div>

        {/* Categories Share breakdown */}
        <div className="col-span-1 lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Percent className="w-5 h-5 text-indigo-650" />
              {translation.categorySales}
            </h3>
            <p className="text-xs text-slate-400">Total revenue contributions per store department</p>
          </div>

          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
            {sortedCategorySales.map((c, idx) => {
              const sharePercent = Math.round((c.amount / totalItemCategorySales) * 100);
              const progressWidth = Math.max(5, (c.amount / maxCategoryAmount) * 105 / 105 * 100);

              // Colors
              const colors = [
                'bg-indigo-600', 'bg-violet-600', 'bg-sky-500', 
                'bg-indigo-400', 'bg-pink-600', 'bg-emerald-605', 'bg-amber-500'
              ];
              const activeColor = colors[idx % colors.length];

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-805 tracking-tight">{c.category}</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      ₹{c.amount} <span className="font-black text-slate-800 ml-1">({sharePercent}%)</span>
                    </span>
                  </div>
                  
                  {/* Progress Line */}
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-150">
                    <div 
                      style={{ width: `${progressWidth}%` }}
                      className={`${activeColor} h-full rounded-full transition-all duration-300`}
                    />
                  </div>
                </div>
              );
            })}

            {sortedCategorySales.length === 0 && (
              <div className="py-12 text-center text-xs text-slate-405">
                Produce checkout tickets to track categorical sales velocity.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Urgent Procurement Restock Recommendations */}
      <div id="reorder-recommendations" className="bg-amber-50/10 border border-amber-200 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold text-amber-800 uppercase tracking-widest flex items-center gap-1.5 font-mono">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Automated Procurement & Reorder Advice
        </h4>
        
        <p className="text-xs text-slate-600">
          Sri Vasavi General Store AI monitors standard shelf items in real time. We advise ordering the following products soon to ensure customer sales are not interrupted:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1.5">
          {inventory.filter(p => p.stock <= p.threshold).map((item) => (
            <div key={item.id} className="bg-white p-3 rounded-xl border border-amber-150 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-slate-850 block">{item.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">Stock level: {item.stock} {item.unit} (Alert: {item.threshold})</span>
              </div>
              <span className={`text-[9.5px] font-extrabold px-2 py-1 rounded-lg ${
                item.stock === 0 ? 'bg-red-50 text-red-650 border border-red-100' : 'bg-amber-50 text-amber-805 border border-amber-205'
              }`}>
                {item.stock === 0 ? 'Urgent Restock' : 'Procure Soon'}
              </span>
            </div>
          ))}

          {inventory.filter(p => p.stock <= p.threshold).length === 0 && (
            <div className="col-span-full text-center text-emerald-805 text-xs font-bold py-3 bg-emerald-50 rounded-xl border border-emerald-150">
              ✓ Excellent! All item stocks are comfortably above safety thresholds. No products require immediate restock orders.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
