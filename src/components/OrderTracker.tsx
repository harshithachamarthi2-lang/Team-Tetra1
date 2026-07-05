import React, { useState } from 'react';
import { CustomerOrder, TranslationDict } from '../types';
import { 
  Calendar, ShoppingCart, Trash2, Printer, Search, ArrowRight,
  TrendingUp, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp 
} from 'lucide-react';

interface OrderTrackerProps {
  orders: CustomerOrder[];
  translation: TranslationDict;
  onCancelOrder: (id: string) => void;
  onDeleteOrder: (id: string) => void;
}

export default function OrderTracker({
  orders,
  translation,
  onCancelOrder,
  onDeleteOrder
}: OrderTrackerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  // Filter orders based on phone numbers, names, or invoice number search
  const filteredOrders = [...orders].reverse().filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.customerPhone.includes(searchTerm) ||
                          o.invoiceId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPayment = paymentFilter === 'All' || o.paymentMode === paymentFilter;
    return matchesSearch && matchesPayment;
  });

  return (
    <div id="order-tracker-container" className="space-y-6">
      
      {/* Search and Filter Feed Header */}
      <div id="tracker-filters-bar" className="bg-white p-4 rounded-2xl border border-slate-205 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        
        <div className="relative w-full md:w-96">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search invoice number, client name, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 w-full border border-slate-205 rounded-xl text-xs bg-slate-50/75 focus:outline-none focus:ring-2 focus:ring-indigo-505 font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-slate-500">Filter Payment:</span>
          {['All', 'Cash', 'UPI', 'Card'].map((pMode) => (
            <button
              key={pMode}
              onClick={() => setPaymentFilter(pMode)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                paymentFilter === pMode
                  ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-605 hover:bg-slate-50'
              }`}
            >
              {pMode}
            </button>
          ))}
        </div>

      </div>

      {/* Orders Ledger Block */}
      <div id="orders-ledger" className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/75 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2 font-mono">
            <ShoppingCart className="w-4 h-4 text-indigo-600" />
            Transactions Ledger Feed ({filteredOrders.length} Invoices)
          </h3>
          <span className="text-xs bg-indigo-50 text-indigo-850 px-3 py-1 rounded-full font-bold border border-indigo-100/50">
            Live Feed Audited
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const isRefunded = order.status === 'Cancelled';

            return (
              <div 
                key={order.id} 
                id={`order-row-${order.id}`}
                className={`transition-colors duration-150 ${isRefunded ? 'bg-red-50/15' : 'hover:bg-slate-50/45'}`}
              >
                {/* Header overview row */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="px-5 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 cursor-pointer select-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded">
                        {order.invoiceId}
                      </span>
                      <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${
                        isRefunded 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-600 font-medium">
                      <span className="font-bold text-slate-800">{order.customerName}</span>
                      <span className="mx-1.5">•</span>
                      <span>{order.customerPhone}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full md:w-auto gap-4">
                    <div className="text-left md:text-right space-y-0.5">
                      <p className="text-sm font-black text-indigo-600">₹{order.finalAmount}</p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {new Date(order.date).toLocaleDateString()} {new Date(order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded">
                        {order.paymentMode === 'Cash' ? '💵 Cash' : order.paymentMode === 'UPI' ? '📱 UPI' : '💳 Card'}
                      </span>
                      
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-405" /> : <ChevronDown className="w-5 h-5 text-slate-405" />}
                    </div>
                  </div>
                </div>

                {/* Expanded details list */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1.5 bg-slate-50/50 border-t border-dashed border-slate-200 space-y-4 text-xs">
                    
                    {/* Items table list */}
                    <div className="bg-white rounded-xl border border-slate-200. overflow-hidden">
                      <div className="grid grid-cols-12 bg-slate-105 p-2 font-bold text-slate-600">
                        <span className="col-span-6 text-left">Product Item</span>
                        <span className="col-span-3 text-center">Price / Unit</span>
                        <span className="col-span-3 text-right">Subtotal</span>
                      </div>
                      
                      <div className="divide-y divide-slate-100">
                        {order.items.map((it, index) => (
                          <div key={index} className="grid grid-cols-12 p-2.5 text-slate-600">
                            <span className="col-span-6 font-bold text-slate-800">{it.name}</span>
                            <span className="col-span-3 text-center">₹{it.pricePerUnit} × {it.quantity} {it.unit}</span>
                            <span className="col-span-3 text-right font-black">₹{it.total}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Operational Actions */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                      <div className="text-slate-400 font-mono text-[10px]">
                        Transaction audit ID: {order.id} | System verified: Yes
                      </div>

                      <div className="flex gap-2">
                        {order.status !== 'Cancelled' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Are you sure you want to cancel this transaction? Stock will NOT be automatically reverse-incremented but status will change.")) {
                                onCancelOrder(order.id);
                              }
                            }}
                            className="bg-red-50 text-red-650 border border-red-200 hover:bg-red-100 px-3 py-1.5 rounded-xl font-bold transition cursor-pointer"
                          >
                            Cancel & Refund Invoice
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Delete this transaction permanently from ledger log? This cannot be undone.")) {
                              onDeleteOrder(order.id);
                            }
                          }}
                          className="bg-slate-100 text-slate-500 border hover:bg-slate-200 p-1.5 rounded-xl transition cursor-pointer"
                          title="Delete Log Entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}

          {filteredOrders.length === 0 && (
            <div className="py-12 bg-white text-center text-xs text-slate-400 font-medium">
              No matching client orders found in ledger history.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
