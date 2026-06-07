/**
 * Step 2: Items Selection
 */
import { useState } from 'react';
import { Minus, Plus, CheckSquare, Square } from 'lucide-react';

export default function StepItemsSelect({ formData, updateFormData, errors }) {
  const order = formData.selectedOrder;
  if (!order) return <p className="text-gray-500">Keine Bestellung ausgew\u00e4hlt.</p>;

  const toggleItem = (item) => {
    const exists = formData.selectedItems.find(si => si.itemId === item.id);
    if (exists) {
      updateFormData({
        selectedItems: formData.selectedItems.filter(si => si.itemId !== item.id),
      });
    } else {
      updateFormData({
        selectedItems: [
          ...formData.selectedItems,
          {
            itemId: item.id,
            name: item.name,
            sku: item.sku,
            quantity: 1,
            maxQuantity: item.quantity,
            price: item.price,
          },
        ],
      });
    }
  };

  const updateQuantity = (itemId, delta) => {
    updateFormData({
      selectedItems: formData.selectedItems.map(si => {
        if (si.itemId === itemId) {
          const newQty = Math.max(1, Math.min(si.maxQuantity, si.quantity + delta));
          return { ...si, quantity: newQty };
        }
        return si;
      }),
    });
  };

  const isSelected = (itemId) => formData.selectedItems.some(si => si.itemId === itemId);

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Artikel ausw\u00e4hlen</h3>
        <p className="text-sm text-gray-500 mt-1">
          W\u00e4hlen Sie die Artikel aus <span className="font-medium text-gray-700">{order.id}</span>, die Sie zur\u00fccksenden m\u00f6chten.
        </p>
      </div>

      {errors.items && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {errors.items}
        </div>
      )}

      <div className="space-y-3">
        {order.items.map((item) => {
          const selected = isSelected(item.id);
          const selectedItem = formData.selectedItems.find(si => si.itemId === item.id);
          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                selected
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleItem(item)}
                  className="flex-shrink-0"
                >
                  {selected ? (
                    <CheckSquare className="h-6 w-6 text-primary-600" />
                  ) : (
                    <Square className="h-6 w-6 text-gray-300 hover:text-gray-400" />
                  )}
                </button>

                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-mono">
                  {item.sku?.slice(0, 4) || 'IMG'}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-sm text-gray-500">SKU: {item.sku} &middot; {item.price.toFixed(2)} \u20ac</p>
                </div>

                {selected && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Menge:</span>
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-semibold text-gray-900">
                      {selectedItem?.quantity || 1}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs text-gray-400">/ {item.quantity}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {formData.selectedItems.length > 0 && (
        <div className="mt-4 p-3 bg-primary-50 rounded-lg text-sm text-primary-700">
          <span className="font-semibold">{formData.selectedItems.length}</span> Artikel ausgew\u00e4hlt
        </div>
      )}
    </div>
  );
}
