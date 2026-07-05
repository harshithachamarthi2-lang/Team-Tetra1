import React, { useState, useEffect } from 'react';
import { GroceryItem, OrderItem, CustomerOrder, TranslationDict } from '../types';
import { ProductIcon } from './InventoryManager';
import { 
  ShoppingCart, User, Phone, Plus, Trash2, Printer, X, CheckCircle2, 
  CreditCard, ArrowRight, Sparkles, RefreshCw, Smartphone, Search
} from 'lucide-react';

interface PosTerminalProps {
  inventory: GroceryItem[];
  translation: TranslationDict;
  language: string;
  onPlaceOrder: (order: CustomerOrder) => void;
  onUpdateInventory: (updated: GroceryItem[]) => void;
}

export default function PosTerminal({
  inventory,
  translation,
  language,
  onPlaceOrder,
  onUpdateInventory
}: PosTerminalProps) {
  // Cart/Basket State
  const [cart, setCart] = useState<OrderItem[]>([]);
  
  // Checkout Customer Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Card'>('Cash');
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  // Search local grocery in billing select list
  const [posSearchText, setPosSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Completed Receipt Modal State
  const [latestOrderReceipt, setLatestOrderReceipt] = useState<CustomerOrder | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Filter products for dropdown
  const filteredProducts = inventory.filter(item => {
    const localName = item.localNames[language as 'en'|'hi'|'te'|'kn'] || item.name;
    const matchesSearch = item.name.toLowerCase().includes(posSearchText.toLowerCase()) ||
                          localName.toLowerCase().includes(posSearchText.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory && item.stock > 0;
  });

  const categories = [
    'All',
    'Grains & Flours',
    'Dals & Pulses',
    'Oils & Ghee',
    'Spices, Salt & Masalas',
    'Dairy & Eggs',
    'Snacks & Packaged Foods',
    'Beverages',
    'Household & Soaps'
  ];

  // Add Item to cart
  const addToCart = (product: GroceryItem) => {
    // Check if product is already in cart
    const existing = cart.find(c => c.itemId === product.id);
    const currentQtyInCart = existing ? existing.quantity : 0;

    if (currentQtyInCart >= product.stock) {
      alert(`Cannot add more! Only ${product.stock} ${product.unit}(s) available in stock.`);
      return;
    }

    if (existing) {
      setCart(cart.map(c => 
        c.itemId === product.id 
          ? { ...c, quantity: c.quantity + 1, total: (c.quantity + 1) * c.pricePerUnit }
          : c
      ));
    } else {
      const newItem: OrderItem = {
        itemId: product.id,
        name: product.name,
        quantity: 1,
        pricePerUnit: product.price,
        total: product.price,
        unit: product.unit
      };
      setCart([...cart, newItem]);
    }
  };

  // Update specific quantity
  const updateQuantity = (itemId: string, newQty: number) => {
    const product = inventory.find(i => i.id === itemId);
    if (!product) return;

    if (newQty > product.stock) {
      alert(`Cannot exceed stock level! Available stock: ${product.stock} ${product.unit}s.`);
      return;
    }

    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart(cart.map(c => 
      c.itemId === itemId 
        ? { ...c, quantity: newQty, total: newQty * c.pricePerUnit }
        : c
    ));
  };

  // Remove from cart
  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(c => c.itemId !== itemId));
  };

  // Total sum of billing
  const cartSubtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const finalPayable = Math.max(0, cartSubtotal - discountAmount);

  // Trigger Bill Placement & Stock Deduction
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // 1. Deduct stock from main inventory state
    const inventoryUpdates = [...inventory];
    for (const cartItem of cart) {
      const matchIndex = inventoryUpdates.findIndex(p => p.id === cartItem.itemId);
      if (matchIndex !== -1) {
        // Safe subtraction
        inventoryUpdates[matchIndex].stock = Math.max(0, inventoryUpdates[matchIndex].stock - cartItem.quantity);
      }
    }
    onUpdateInventory(inventoryUpdates);

    // 2. Generate transaction order record
    const uniqueInvoiceNum = `INV-26-${Math.floor(1000 + Math.random() * 9000)}`;
    const billOrder: CustomerOrder = {
      id: `ord-${Date.now()}`,
      invoiceId: uniqueInvoiceNum,
      customerName: customerName.trim() || 'Valued Walk-in Customer',
      customerPhone: customerPhone.trim() || 'N/A',
      items: [...cart],
      totalAmount: cartSubtotal,
      discount: discountAmount,
      finalAmount: finalPayable,
      paymentMode: paymentMode,
      status: 'Completed',
      date: new Date().toISOString()
    };

    onPlaceOrder(billOrder);
    setLatestOrderReceipt(billOrder);
    setShowReceiptModal(true);

    // 3. Reset Cart state
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscountAmount(0);
  };

  // Quick print handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="checkout-terminal-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Selection Panel: Grains, Oils, Biscuits catalog */}
      <div id="billing-catalogue" className="col-span-1 lg:col-span-12 xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-5 h-5 text-indigo-600" />
              {translation.selectProduct}
            </h3>
            <p className="text-xs text-slate-400">Press on groceries below to add to customer's basket</p>
          </div>
          
          {/* Quick Select Category tab */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-xl bg-slate-50 px-3 py-2 font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {categories.map((c, idx) => (
              <option key={idx} value={c}>{c === 'All' ? 'All categories' : c}</option>
            ))}
          </select>
        </div>

        {/* Quick select search bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder={translation.searchPlaceholder}
            value={posSearchText}
            onChange={(e) => setPosSearchText(e.target.value)}
            className="pl-8 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* List catalog items to add with quick price labels */}
        <div id="pos-catalog-grid" className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[460px] pr-1">
          {filteredProducts.map((p) => {
            const localizedDisplayName = p.localNames[language as 'en'|'hi'|'te'|'kn'] || p.name;
            const inCartCount = cart.find(c => c.itemId === p.id)?.quantity || 0;
            const isCriticalStock = p.stock <= p.threshold;

            return (
              <button
                key={p.id}
                id={`catalog-pos-${p.id}`}
                onClick={() => addToCart(p)}
                className={`text-left p-3.5 rounded-xl border flex flex-col justify-between transition-all relative cursor-pointer ${
                  inCartCount > 0 
                    ? 'border-indigo-600 bg-indigo-50/45 ring-1 ring-indigo-500 shadow-xs' 
                    : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50'
                }`}
              >
                {/* Visual stock tag indicator */}
                {isCriticalStock && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Low stock alert" />
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <ProductIcon name={p.iconName} className="w-4 h-4 text-slate-500" />
                    <span className="text-[9px] uppercase font-bold tracking-wider">{p.unit}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{p.name}</h4>
                  {language !== 'en' && (
                    <h5 className="text-[10px] font-semibold text-indigo-600 truncate">{localizedDisplayName}</h5>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100/60 mt-2">
                  <span className="text-xs font-black text-slate-900">₹{p.price}</span>
                  
                  {inCartCount > 0 ? (
                    <span className="bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {inCartCount} in bill
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                      Qty: {p.stock}
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="col-span-full py-10 text-center text-xs text-slate-400 font-medium">
              No available items found in this section.
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel & Checkout Details */}
      <div id="billing-cart-panel" className="col-span-1 lg:col-span-12 xl:col-span-5 flex flex-col gap-5">
        
        {/* Cart Itemizations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex-1 flex flex-col justify-between space-y-4 shadow-sm">
          <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
              {translation.cart} ({cart.length})
            </span>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-[10px] text-red-500 hover:underline font-bold"
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* List current Items in basket */}
          <div className="space-y-3 overflow-y-auto max-h-[220px] flex-1 pr-1">
            {cart.map((item) => (
              <div 
                key={item.itemId} 
                id={`cart-item-${item.itemId}`}
                className="flex items-center justify-between text-xs py-2 border-b border-slate-50"
              >
                <div className="flex-1 min-w-0 pr-2">
                  <h4 className="font-bold text-slate-900 truncate">{item.name}</h4>
                  <p className="text-[10px] text-slate-400 font-medium font-mono">₹{item.pricePerUnit} per {item.unit}</p>
                </div>
                
                {/* Quantity adjustments slider */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                    className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-200"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={item.quantity}
                    className="w-8 py-0.5 text-center text-xs font-black border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    onChange={(e) => updateQuantity(item.itemId, parseInt(e.target.value) || 0)}
                  />
                  <button
                    onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                    className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs hover:bg-slate-200"
                  >
                    +
                  </button>
                </div>

                <div className="w-16 text-right font-extrabold text-slate-800 shrink-0 ml-1">
                  ₹{item.total}
                </div>

                <button
                  onClick={() => removeFromCart(item.itemId)}
                  className="text-slate-300 hover:text-red-500 p-1 ml-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="text-center py-10 text-slate-400 flex flex-col items-center justify-center space-y-1.5">
                <ShoppingCart className="w-8 h-8 text-slate-200" />
                <p className="text-xs">{translation.emptyCart}</p>
              </div>
            )}
          </div>

          {/* Calculations Summary */}
          <div className="border-t border-slate-150 pt-3 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500 font-semibold">
              <span>{translation.total}</span>
              <span>₹{cartSubtotal}</span>
            </div>
            
            {/* Discount application absolute */}
            <div className="flex items-center justify-between text-slate-500">
              <span className="font-semibold">{translation.applyDiscount}</span>
              <div className="flex items-center">
                <span className="mr-1">₹</span>
                <input
                  type="number"
                  min={0}
                  max={cartSubtotal}
                  value={discountAmount || ''}
                  placeholder="0"
                  onChange={(e) => setDiscountAmount(Math.min(cartSubtotal, parseFloat(e.target.value) || 0))}
                  className="border border-slate-200 rounded px-2 py-0.5 w-16 text-center focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                  disabled={cart.length === 0}
                />
              </div>
            </div>

            <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-dashed border-slate-200 pt-2">
              <span>{translation.payableAmount}</span>
              <span className="text-indigo-600 font-bold">₹{finalPayable}</span>
            </div>
          </div>
        </div>

        {/* Customer Information Form & Checkout Submit */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 font-mono">
            {translation.customerDetails}
          </h4>

          <form onSubmit={handleCheckout} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">{translation.customerNameLabel}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Kumar Vardhan"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="pl-7 pr-2 py-1.5 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    disabled={cart.length === 0}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">{translation.phoneLabel}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="9988776655"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    className="pl-7 pr-2 py-1.5 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    disabled={cart.length === 0}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Option Selector */}
            <div className="space-y-1 pb-1">
              <label className="text-[10px] font-bold text-slate-500 block">{translation.paymentMethod}</label>
              <div className="grid grid-cols-3 gap-1">
                {(['Cash', 'UPI', 'Card'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold border transition ${
                      paymentMode === mode 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs' 
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                    disabled={cart.length === 0}
                  >
                    {mode === 'Cash' ? '💵 Cash' : mode === 'UPI' ? '📱 UPI' : '💳 Card'}
                  </button>
                ))}
              </div>
            </div>

            <button
              id="pos-submit-btn"
              type="submit"
              className="w-full bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
              disabled={cart.length === 0}
            >
              <span>{translation.placeOrder}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Receipts Generator Modal overlay */}
      {showReceiptModal && latestOrderReceipt && (
        <div id="receipt-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="bg-slate-100 rounded-2xl shadow-2xl border border-slate-350 max-w-md w-full p-6 space-y-4 my-8">
            
            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Receipt Generated Successfully
              </span>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="p-1 hover:bg-slate-50 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Digital Receipt Card Frame */}
            <div 
              id="printable-tax-invoice" 
              className="bg-white border-2 border-slate-300 shadow-sm rounded-xl p-6 font-mono text-xs text-slate-800 space-y-4 relative overflow-hidden"
            >
              {/* Decorative border layout */}
              <div className="absolute top-0 inset-x-0 h-1 bg-indigo-600" />
              
              <div className="text-center space-y-1">
                <h1 className="text-sm font-extrabold text-slate-900 tracking-tight uppercase">Sri Vasavi Kirana & General Stores</h1>
                <p className="text-[10px] text-slate-500">Devi chowk, Rajahmundry</p>
                <p className="text-[10px] text-slate-500">Phone: 9123456789 | GSTIN: 36AAFV7721A1ZB</p>
                <div className="border-t border-dashed border-slate-300 pt-2 font-bold uppercase tracking-wider text-[11px] text-slate-700">
                  {translation.receiptHeader}
                </div>
              </div>

              {/* Invoice Meta */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-600 py-1 border-y border-dashed border-slate-300">
                <div>
                  <span className="font-bold">{translation.receiptNumber}:</span> {latestOrderReceipt.invoiceId}
                </div>
                <div className="text-right">
                  <span className="font-bold">{translation.dateLabel}:</span> {new Date(latestOrderReceipt.date).toLocaleString([], {hour: '2-digit', minute:'2-digit', year:'numeric', month:'numeric', day:'numeric'})}
                </div>
                <div>
                  <span className="font-bold">Customer:</span> {latestOrderReceipt.customerName}
                </div>
                <div className="text-right">
                  <span className="font-bold">Phone:</span> {latestOrderReceipt.customerPhone}
                </div>
                <div>
                  <span className="font-bold">Payment Mode:</span> {latestOrderReceipt.paymentMode}
                </div>
              </div>

              {/* Item Tables */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 font-bold border-b pb-1 text-slate-700">
                  <span className="col-span-6 text-left">ITEM NAME</span>
                  <span className="col-span-3 text-center">QTY</span>
                  <span className="col-span-3 text-right">PRICE (₹)</span>
                </div>
                
                <div className="space-y-1 max-h-[140px] overflow-y-auto">
                  {latestOrderReceipt.items.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-12 text-slate-650">
                      <span className="col-span-6 text-left truncate">{it.name}</span>
                      <span className="col-span-3 text-center">{it.quantity} {it.unit}</span>
                      <span className="col-span-3 text-right">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invoice Calculations */}
              <div className="border-t border-dashed border-slate-300 pt-2.5 space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-650">
                  <span>Gross Total:</span>
                  <span>₹{latestOrderReceipt.totalAmount}</span>
                </div>
                {latestOrderReceipt.discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount Applied:</span>
                    <span>-₹{latestOrderReceipt.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-650">
                  <span>CGST (2.5%):</span>
                  <span>₹{(latestOrderReceipt.finalAmount * 0.025).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-650">
                  <span>SGST (2.5%):</span>
                  <span>₹{(latestOrderReceipt.finalAmount * 0.025).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-slate-900 text-xs border-t pt-1.5 pb-1">
                  <span>NET PAYABLE TOTAL:</span>
                  <span>₹{latestOrderReceipt.finalAmount}</span>
                </div>
              </div>

              {/* Modern Indian GPay payment check and styled QR Code placeholder for billing customer service */}
              {latestOrderReceipt.paymentMode === 'UPI' && (
                <div className="bg-indigo-50/50 border border-indigo-150 rounded-xl p-3 text-center space-y-2">
                  <div className="flex justify-center items-center gap-1 font-bold text-[10px] text-indigo-800 uppercase">
                    <Smartphone className="w-4 h-4 text-indigo-700" />
                    BHIM UPI Scan to Pay ₹{latestOrderReceipt.finalAmount}
                  </div>
                  
                  {/* Styled simulated QR Code */}
                  <div className="mx-auto w-24 h-24 bg-white p-1 border border-slate-300 flex items-center justify-center relative rounded-md">
                    <div className="grid grid-cols-3 gap-1 opacity-75">
                      {[...Array(9)].map((_, i) => (
                        <div key={i} className={`w-6 h-6 border-2 border-slate-800 ${i % 3 === 0 ? 'bg-slate-800' : 'bg-transparent'}`} />
                      ))}
                    </div>
                    {/* Inner brand emblem */}
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white font-extrabold text-[8px] px-1 rounded uppercase tracking-wider scale-90">
                      UPI
                    </span>
                  </div>
                  <p className="text-[8px] text-slate-500 font-sans">Supported by GPay, PhonePe, Paytm, and BHIM</p>
                </div>
              )}

              {/* Gratitude greetings */}
              <div className="text-center pt-2 border-t border-dashed border-slate-300 space-y-1 text-slate-500 text-[10px]">
                <p className="text-[10px] font-bold text-slate-700">{translation.thankYouMessage}</p>
                <p>Designed for digital audit & customer service.</p>
              </div>

            </div>

            {/* Print or continue transaction */}
            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="w-1/2 bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold leading-none flex items-center justify-center gap-1.5 hover:bg-slate-850 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                {translation.printReceipt}
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="w-1/2 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold leading-none flex items-center justify-center gap-1.5 hover:bg-indigo-700 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {translation.backToPos}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
