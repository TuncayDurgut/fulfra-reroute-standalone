/**
 * Step 1: Order Selection
 */
import { Package, Calendar, ShoppingBag, ChevronRight } from 'lucide-react';
import { DUMMY_ORDERS } from '../../../data/dummyOrders';

export default function StepOrderSelect({ formData, updateFormData, errors }) {
  const orders = DUMMY_ORDERS;

  const selectOrder = (order) => {
    updateFormData({
      selectedOrder: order,
      selectedItems: [],
      itemDetails: {},
    });
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Bestellung ausw\u00e4hlen</h3>
        <p className="text-sm text-gray-500 mt-1">
          W\u00e4hlen Sie die Bestellung, f\u00fcr die Sie eine Retoure erstellen m\u00f6chten.
        </p>
      </div>

      {errors.order && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {errors.order}
        </div>
      )}

      <div className="space-y-3">
        {orders.map((order) => {
          const isSelected = formData.selectedOrder?.id === order.id;
          return (
            <button
              key={order.id}
              onClick={() => selectOrder(order)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-primary-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-primary-100' : 'bg-gray-100'
                  }`}>
                    <Package className={`h-6 w-6 ${isSelected ? 'text-primary-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{order.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {order.marketplace}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(order.date).toLocaleDateString('de-DE')}
                      </span>
                      <span className="flex items-center gap-1">
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {order.items.length} Artikel
                      </span>
                      <span className="font-medium text-gray-700">
                        {order.total.toFixed(2)} \u20ac
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className={`h-5 w-5 ${isSelected ? 'text-primary-600' : 'text-gray-300'}`} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
