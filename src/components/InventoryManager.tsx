import React, { useState } from 'react';
import { GroceryItem, TranslationDict } from '../types';
import { 
  Search, AlertTriangle, Plus, Edit2, Trash2, Lock, Unlock, 
  Check, X, Wheat, Bean, Droplets, Droplet, Cookie, Sparkles, 
  Flame, Soup, Dribbble, IceCream, GlassWater, Cylinder, HeartPulse, 
  ShoppingBag, HelpCircle, ArrowRight
} from 'lucide-react';

// Product icon mapper to avoid index type errors
export function ProductIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const cn = className;
  switch (name) {
    case 'Wheat': return <Wheat className={cn} />;
    case 'Bean': return <Bean className={cn} />;
    case 'Droplets': return <Droplets className={cn} />;
    case 'Droplet': return <Droplet className={cn} />;
    case 'Cookie': return <Cookie className={cn} />;
    case 'Sparkles': return <Sparkles className={cn} />;
    case 'Flame': return <Flame className={cn} />;
    case 'Soup': return <Soup className={cn} />;
    case 'Dribbble': return <Dribbble className={cn} />;
    case 'IceCream': return <IceCream className={cn} />;
    case 'GlassWater': return <GlassWater className={cn} />;
    case 'Cylinder': return <Cylinder className={cn} />;
    case 'HeartPulse': return <HeartPulse className={cn} />;
    case 'ShoppingBag': return <ShoppingBag className={cn} />;
    default: return <HelpCircle className={cn} />;
  }
}

interface InventoryManagerProps {
  inventory: GroceryItem[];
  translation: TranslationDict;
  language: string;
  isOwnerMode: boolean;
  setOwnerMode: (active: boolean) => void;
  onUpdateInventory: (updated: GroceryItem[]) => void;
}

export default function InventoryManager({
  inventory,
  translation,
  language,
  isOwnerMode,
  setOwnerMode,
  onUpdateInventory
}: InventoryManagerProps) {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Owner Authorization Modal/Field State
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  // Edit / Add Item States
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editItemState, setEditItemState] = useState<Partial<GroceryItem>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Item State Form
  const [newItemState, setNewItemState] = useState<Omit<GroceryItem, 'id'>>({
    name: '',
    category: 'Grains & Flours',
    price: 0,
    stock: 0,
    unit: 'kg',
    threshold: 5,
    localNames: { en: '', hi: '', te: '', kn: '' },
    iconName: 'ShoppingBag'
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

  // Pin verification
  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '1234') {
      setOwnerMode(true);
      setPinError(false);
      setShowPinModal(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  // Filter computation
  const filteredProducts = inventory.filter(item => {
    const localName = item.localNames[language as 'en'|'hi'|'te'|'kn'] || item.name;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          localName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStock = !showLowStockOnly || item.stock <= item.threshold;

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Start edit action
  const startEdit = (item: GroceryItem) => {
    setEditingItemId(item.id);
    setEditItemState({ ...item });
  };

  // Save edit action
  const saveEdit = () => {
    if (!editItemState.name?.trim() || !editItemState.price || editItemState.price <= 0) return;
    
    const updated = inventory.map(item => 
      item.id === editingItemId ? (editItemState as GroceryItem) : item
    );
    onUpdateInventory(updated);
    setEditingItemId(null);
    setEditItemState({});
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingItemId(null);
    setEditItemState({});
  };

  // Delete product
  const deleteProduct = (id: string) => {
    if (confirm("Are you sure you want to delete this grocery product from inventory?")) {
      const updated = inventory.filter(p => p.id !== id);
      onUpdateInventory(updated);
    }
  };

  // Fast stock increment/restock action
  const quickRestock = (id: string, amount: number) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return { ...item, stock: item.stock + amount };
      }
      return item;
    });
    onUpdateInventory(updated);
  };

  // Create new product
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemState.name.trim() || newItemState.price <= 0) return;

    // Fill local names with the English fallback, if the relevant fields are blank
    const filledLocalNames = {
      en: newItemState.localNames.en.trim() || newItemState.name,
      hi: newItemState.localNames.hi.trim() || newItemState.name,
      te: newItemState.localNames.te.trim() || newItemState.name,
      kn: newItemState.localNames.kn.trim() || newItemState.name,
    };

    const newProduct: GroceryItem = {
      id: `prod-${Date.now()}`,
      ...newItemState,
      localNames: filledLocalNames
    };

    onUpdateInventory([...inventory, newProduct]);
    setShowAddModal(false);
    
    // Reset form
    setNewItemState({
      name: '',
      category: 'Grains & Flours',
      price: 0,
      stock: 0,
      unit: 'kg',
      threshold: 5,
      localNames: { en: '', hi: '', te: '', kn: '' },
      iconName: 'ShoppingBag'
    });
  };

  return (
    <div id="inventory-manager-container" className="space-y-6">
      
      {/* Search and Action Bar */}
      <div id="inventory-controls" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            id="inventory-search"
            type="text"
            placeholder={translation.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 text-slate-800"
          />
        </div>

        {/* Categories Tab Pill Selectors */}
        <div id="category-selector-container" className="flex flex-wrap gap-1 w-full md:w-auto">
          <select
            id="category-dropdown"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full md:w-48 py-2 px-3 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {categories.map((cat, index) => (
              <option key={index} value={cat}>
                {cat === 'All' ? translation.allCategories : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Status and Switch Mode */}
        <div id="special-toggles" className="flex items-center gap-3 w-full md:w-auto justify-end">
          
          <button
            id="btn-toggle-lowstock"
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1 border transition-all ${
              showLowStockOnly 
                ? 'bg-amber-50 border-amber-250 text-amber-800 h-9 shrink-0 shadow-xs' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">{translation.lowStockItems}</span>
          </button>

          {/* Owner Mode Actions */}
          {isOwnerMode ? (
            <div id="owner-badge-actions" className="flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-800 text-xs px-2.5 py-1.5 rounded-xl border border-emerald-200 font-bold flex items-center gap-1 shadow-xs">
                <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                {translation.ownerModeActive}
              </span>
              <button
                id="btn-add-grocery"
                onClick={() => setShowAddModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-sm font-bold shadow transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {translation.addItem}
              </button>
              <button
                id="btn-exit-owner"
                onClick={() => setOwnerMode(false)}
                className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
                title={translation.exitOwnerMode}
              >
                {translation.exitOwnerMode}
              </button>
            </div>
          ) : (
            <button
              id="btn-enter-owner"
              onClick={() => setShowPinModal(true)}
              className="bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-900 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4 text-indigo-400" />
              {translation.ownerAccess}
            </button>
          )}

        </div>
      </div>

      {/* Grid of Groceries */}
      <div id="inventory-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((item) => {
          const isItemEditing = editingItemId === item.id;
          const isLowOnStock = item.stock <= item.threshold;
          const outOfStock = item.stock === 0;
          const localizedName = item.localNames[language as 'en'|'hi'|'te'|'kn'] || item.name;

          return (
            <div 
              key={item.id} 
              id={`prod-card-${item.id}`}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all relative ${
                outOfStock 
                  ? 'border-red-300 ring-2 ring-red-50' 
                  : isLowOnStock 
                    ? 'border-amber-300 ring-2 ring-amber-50' 
                    : 'border-slate-200'
              }`}
            >
              {/* Corner Badge Alert */}
              {outOfStock ? (
                <span className="absolute top-3 right-3 bg-red-650 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full tracking-wider">
                  {translation.outOfStock}
                </span>
              ) : isLowOnStock ? (
                <span className="absolute top-3 right-3 bg-amber-500 text-stone-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full tracking-wider animate-pulse">
                  LOW STOCK
                </span>
              ) : null}

              {/* Card Body */}
              <div className="space-y-3">
                {/* Product Core Details */}
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-xl ${
                    outOfStock ? 'bg-red-50 text-red-600' : isLowOnStock ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-650'
                  }`}>
                    <ProductIcon name={item.iconName} className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-bold text-slate-400 capitalize tracking-wider block">
                      {item.category}
                    </span>
                    
                    {isItemEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editItemState.name || ''}
                          className="w-full text-sm font-semibold border border-slate-300 rounded px-2 py-1 text-slate-800 bg-slate-50 focus:ring-2 focus:ring-indigo-550"
                          onChange={(e) => setEditItemState({ ...editItemState, name: e.target.value })}
                        />
                        <div className="grid grid-cols-4 gap-1 text-[11px] text-slate-500">
                          <div>
                            <label className="block text-[9px] font-bold">EN Name</label>
                            <input
                              type="text"
                              value={editItemState.localNames?.en || ''}
                              className="w-full border border-slate-200 rounded p-0.5 text-slate-800 bg-white"
                              onChange={(e) => setEditItemState({ 
                                ...editItemState, 
                                localNames: { ...editItemState.localNames!, en: e.target.value } 
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold">हिन्दी</label>
                            <input
                              type="text"
                              value={editItemState.localNames?.hi || ''}
                              className="w-full border border-slate-200 rounded p-0.5 text-slate-800 bg-white"
                              onChange={(e) => setEditItemState({ 
                                ...editItemState, 
                                localNames: { ...editItemState.localNames!, hi: e.target.value } 
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold">తెలుగు</label>
                            <input
                              type="text"
                              value={editItemState.localNames?.te || ''}
                              className="w-full border border-slate-200 rounded p-0.5 text-slate-800 bg-white"
                              onChange={(e) => setEditItemState({ 
                                ...editItemState, 
                                localNames: { ...editItemState.localNames!, te: e.target.value } 
                              })}
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold">ಕನ್ನಡ</label>
                            <input
                              type="text"
                              value={editItemState.localNames?.kn || ''}
                              className="w-full border border-slate-200 rounded p-0.5 text-slate-800 bg-white"
                              onChange={(e) => setEditItemState({ 
                                ...editItemState, 
                                localNames: { ...editItemState.localNames!, kn: e.target.value } 
                              })}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                        {language !== 'en' && (
                          <h4 className="text-xs font-semibold text-indigo-600">{localizedName}</h4>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Values (Price, Stock) */}
                <div className="grid grid-cols-2 gap-2 pt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">{translation.priceLabel}</span>
                    {isItemEditing ? (
                      <div className="flex items-center">
                        <span className="text-sm mr-1">₹</span>
                        <input
                          type="number"
                          value={editItemState.price || 0}
                          className="w-20 text-xs border border-slate-300 rounded px-1.5 py-0.5 font-bold focus:outline-none"
                          onChange={(e) => setEditItemState({ ...editItemState, price: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    ) : (
                      <span className="text-base font-extrabold text-slate-800">
                        ₹{item.price} <span className="text-xs font-normal text-slate-500">/ {item.unit}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">{translation.stockLabel}</span>
                    {isItemEditing ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={editItemState.stock || 0}
                          className="w-16 text-xs border border-slate-300 rounded px-1.5 py-0.5 font-bold focus:outline-none"
                          onChange={(e) => setEditItemState({ ...editItemState, stock: parseInt(e.target.value) || 0 })}
                        />
                        <span className="text-xs text-slate-500">{item.unit}</span>
                      </div>
                    ) : (
                      <span className={`text-base font-extrabold ${
                        outOfStock ? 'text-red-500 font-black' : isLowOnStock ? 'text-amber-600' : 'text-slate-800'
                      }`}>
                        {item.stock} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Threshold level editing details only visible to Owner */}
                {isOwnerMode && (
                  <div className="border-t border-dashed border-slate-205 pt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-550 font-semibold">{translation.thresholdLabel}:</span>
                    {isItemEditing ? (
                      <input
                        type="number"
                        value={editItemState.threshold || 0}
                        className="w-12 text-center border rounded px-1 text-slate-800 font-bold"
                        onChange={(e) => setEditItemState({ ...editItemState, threshold: parseInt(e.target.value) || 0 })}
                      />
                    ) : (
                      <span className="font-bold text-slate-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        {item.threshold} {item.unit}s
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Actions Row */}
              <div className="pt-4 flex items-center justify-between gap-2 border-t border-slate-100 mt-4">
                {isOwnerMode ? (
                  isItemEditing ? (
                    <div id="editing-actions-block" className="flex items-center gap-1.5 w-full justify-end">
                      <button
                        onClick={saveEdit}
                        className="bg-emerald-600 text-white rounded-lg p-1.5 hover:bg-emerald-700 transition"
                        title="Accept changes"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="bg-slate-300 text-slate-700 rounded-lg p-1.5 hover:bg-slate-400 transition"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div id="owner-actions-block" className="flex items-center justify-between w-full">
                      {/* Quick restock buttons */}
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => quickRestock(item.id, 5)}
                          className="bg-indigo-50/70 text-indigo-800 text-[10px] font-black px-2.5 py-1.5 rounded-lg border border-indigo-200/50 hover:bg-indigo-100 cursor-pointer"
                        >
                          +5 Stock
                        </button>
                        <button
                          onClick={() => quickRestock(item.id, 10)}
                          className="bg-indigo-50/70 text-indigo-800 text-[10px] font-black px-2.5 py-1.5 rounded-lg border border-indigo-200/50 hover:bg-indigo-100 cursor-pointer"
                        >
                          +10 Stock
                        </button>
                      </div>

                      {/* Edit or Delete Icon buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(item)}
                          className="text-slate-400 hover:text-slate-800 p-1.5 hover:bg-slate-50 rounded-lg transition"
                          title="Modify product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(item.id)}
                          className="text-red-400 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition"
                          title="Remove product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="text-[11px] text-slate-500 italic font-semibold">
                    {outOfStock ? (
                      <span className="text-red-650 font-extrabold flex items-center gap-1">
                        ⚠️ Please request restock from Srinivas Chamarthi
                      </span>
                    ) : isLowOnStock ? (
                      <span className="text-amber-600 font-bold">
                        ⚠️ Running very low on shelves!
                      </span>
                    ) : (
                      <span className="text-indigo-600 font-extrabold flex items-center gap-0.5">
                        <Check className="w-3.5 h-3.5" /> Plentifully in-stock
                      </span>
                    )}
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="bg-slate-50 p-10 text-center rounded-2xl border border-dashed border-slate-200">
          <AlertTriangle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-750">No Grocery Products Found</h4>
          <p className="text-xs text-slate-500 mt-1">Try tweaking your search keywords or choosing a different category.</p>
        </div>
      )}

      {/* 4-digit PIN dialog modal */}
      {showPinModal && (
        <div id="pin-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{translation.ownerAccess}</h3>
              <p className="text-xs text-slate-500">{translation.enterPin}</p>
            </div>

            <form onSubmit={handleVerifyPin} className="space-y-3">
              <input
                id="owner-pin-input"
                type="password"
                maxLength={4}
                required
                placeholder="PIN"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center text-xl font-bold tracking-widest border border-slate-200 rounded-xl py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
              {pinError && (
                <p className="text-[11px] text-red-650 font-semibold text-center">{translation.invalidPin}</p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinModal(false);
                    setPinInput('');
                    setPinError(false);
                  }}
                  className="w-1/2 border border-slate-200 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {translation.cancel}
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-slate-900 text-white py-2 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Verify PIN
                </button>
              </div>
            </form>
            <div className="text-[10px] text-slate-400 bg-slate-50 p-2 rounded border border-slate-100 text-center">
              Testing Hint: Enter pin <span className="font-bold underline text-slate-705">1234</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal (Only owner mode) */}
      {showAddModal && (
        <div id="add-grocery-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto w-full h-full">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-4 my-8">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">{translation.addItem}</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500">{translation.itemName} (English Billing Name)*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fortune Mustard Oil 1L"
                  value={newItemState.name}
                  onChange={(e) => setNewItemState({ ...newItemState, name: e.target.value })}
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl py-2 px-3 text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-505"
                />
              </div>

              {/* Multi-lingual entry names explicitly for localization */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-3">
                <span className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 font-mono">Local Translation Names (Optional)</span>
                
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">हिन्दी (Hindi)</label>
                    <input
                      type="text"
                      placeholder="e.g. सरसो तेल १ लीटर"
                      value={newItemState.localNames.hi}
                      onChange={(e) => setNewItemState({ 
                         ...newItemState, 
                         localNames: { ...newItemState.localNames, hi: e.target.value } 
                      })}
                      className="w-full border border-slate-200 rounded-xl p-2 text-slate-800 focus:outline-none bg-white focus:ring-1 focus:ring-indigo-550"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-505">తెలుగు (Telugu)</label>
                    <input
                      type="text"
                      placeholder="e.g. ఆవనూనె 1 లీటర్"
                      value={newItemState.localNames.te}
                      onChange={(e) => setNewItemState({ 
                         ...newItemState, 
                         localNames: { ...newItemState.localNames, te: e.target.value } 
                      })}
                      className="w-full border border-slate-200 rounded-xl p-2 text-slate-800 focus:outline-none bg-white focus:ring-1 focus:ring-indigo-550"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-505">ಕನ್ನಡ (Kannada)</label>
                    <input
                      type="text"
                      placeholder="e.g. ಸಾಸಿವೆ ಎಣ್ಣೆ ೧ ಲೀಟರ್"
                      value={newItemState.localNames.kn}
                      onChange={(e) => setNewItemState({ 
                         ...newItemState, 
                         localNames: { ...newItemState.localNames, kn: e.target.value } 
                      })}
                      className="w-full border border-slate-200 rounded-xl p-2 text-slate-800 focus:outline-none bg-white focus:ring-1 focus:ring-indigo-550"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-505">English (Display Reference)</label>
                    <input
                      type="text"
                      placeholder="e.g. Fortune Mustard Oil 1L"
                      value={newItemState.localNames.en}
                      onChange={(e) => setNewItemState({ 
                         ...newItemState, 
                         localNames: { ...newItemState.localNames, en: e.target.value } 
                      })}
                      className="w-full border border-slate-200 rounded-xl p-2 text-slate-830 focus:outline-none bg-white focus:ring-1 focus:ring-indigo-505"
                    />
                  </div>
                </div>
              </div>

              {/* Categorization & Icons Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">{translation.categoryLabel}*</label>
                  <select
                    value={newItemState.category}
                    onChange={(e) => setNewItemState({ ...newItemState, category: e.target.value })}
                    className="w-full border border-slate-205 rounded-xl py-2 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-semibold text-slate-700 hover:border-slate-350 cursor-pointer"
                  >
                    {categories.filter(c => c !== 'All').map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">Display Icon Visual</label>
                  <select
                    value={newItemState.iconName}
                    onChange={(e) => setNewItemState({ ...newItemState, iconName: e.target.value })}
                    className="w-full border border-slate-205 rounded-xl py-2 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="ShoppingBag">Shopping Bag (General)</option>
                    <option value="Wheat">Wheat (Flours / Atta)</option>
                    <option value="Bean">Beans (Lentils / Dals)</option>
                    <option value="Droplet">Droplet (Oils / Ghee)</option>
                    <option value="Droplets">Water Wave (Liquid Soft Drink)</option>
                    <option value="Cookie">Cookie (Biscuits / Snacks)</option>
                    <option value="Flame">Flame (Red Chilli / Pepper)</option>
                    <option value="Soup">Bowl (Noodles / Soup)</option>
                    <option value="GlassWater">Glass (Tea / Drinks)</option>
                    <option value="Cylinder">Cylinder (Cleaners / Household)</option>
                    <option value="HeartPulse">Heart Soap (Handwash Soap)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/50">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500">{translation.priceLabel}*</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newItemState.price || ''}
                    onChange={(e) => setNewItemState({ ...newItemState, price: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-slate-200 rounded-xl p-1.5 text-xs text-slate-800 bg-white text-center font-bold focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-505">{translation.stockLabel}*</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newItemState.stock || ''}
                    onChange={(e) => setNewItemState({ ...newItemState, stock: parseInt(e.target.value) || 0 })}
                    className="w-full border border-slate-200 rounded-xl p-1.5 text-xs text-slate-800 bg-white text-center font-bold focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-505">{translation.unitLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder="kg / packet"
                    value={newItemState.unit}
                    onChange={(e) => setNewItemState({ ...newItemState, unit: e.target.value.toLowerCase() })}
                    className="w-full border border-slate-200 rounded-xl p-1.5 text-xs text-slate-800 bg-white text-center outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-505">{translation.thresholdLabel}*</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newItemState.threshold || ''}
                    onChange={(e) => setNewItemState({ ...newItemState, threshold: parseInt(e.target.value) || 0 })}
                    className="w-full border border-slate-205 rounded-xl p-1.5 text-xs text-slate-800 bg-white text-center font-bold focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-205">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 border border-slate-200 py-2.5 rounded-xl text-xs font-semibold text-slate-650 hover:bg-slate-105 cursor-pointer"
                >
                  {translation.cancel}
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-semibold shadow-sm cursor-pointer transition-all"
                >
                  {translation.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
