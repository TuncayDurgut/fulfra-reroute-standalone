/**
 * ReturnWizard - Multi-step return creation wizard (4 steps)
 * Step 1: Order Selection
 * Step 2: Items Selection
 * Step 3: Return Details (reason, grade, photos, notes)
 * Step 4: Confirmation & Submit
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, X, Check } from 'lucide-react';
import StepOrderSelect from './steps/StepOrderSelect';
import StepItemsSelect from './steps/StepItemsSelect';
import StepReturnDetails from './steps/StepReturnDetails';
import StepConfirmation from './steps/StepConfirmation';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Bestellung', description: 'Bestellung ausw\u00e4hlen' },
  { id: 2, title: 'Artikel', description: 'Artikel ausw\u00e4hlen' },
  { id: 3, title: 'Details', description: 'Grund & Zustand' },
  { id: 4, title: 'Best\u00e4tigung', description: '\u00dcberpr\u00fcfen & Absenden' },
];

export default function ReturnWizard({ onClose, onSubmit }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    selectedOrder: null,
    selectedItems: [],       // { itemId, name, sku, quantity, maxQuantity, price }
    itemDetails: {},          // { [itemId]: { reason, reasonDetail, grade, photos, notes } }
    refundMethod: 'original_payment',
    customerNotes: '',
    pickupRequested: false,
  });

  const [errors, setErrors] = useState({});

  const updateFormData = useCallback((updates) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setErrors({});
  }, []);

  // Validation per step
  const validateStep = (step) => {
    const newErrors = {};
    switch (step) {
      case 1:
        if (!formData.selectedOrder) newErrors.order = 'Bitte w\u00e4hlen Sie eine Bestellung aus.';
        break;
      case 2:
        if (formData.selectedItems.length === 0) newErrors.items = 'Bitte w\u00e4hlen Sie mindestens einen Artikel aus.';
        break;
      case 3:
        formData.selectedItems.forEach(item => {
          const details = formData.itemDetails[item.itemId];
          if (!details?.reason) {
            newErrors[`reason_${item.itemId}`] = `Bitte w\u00e4hlen Sie einen Grund f\u00fcr "${item.name}".`;
          }
          if (!details?.grade) {
            newErrors[`grade_${item.itemId}`] = `Bitte w\u00e4hlen Sie einen Zustand f\u00fcr "${item.name}".`;
          }
        });
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      // Build API payload
      const payload = {
        original_order_id: formData.selectedOrder.id,
        marketplace_source: formData.selectedOrder.marketplace,
        preferred_refund_method: formData.refundMethod,
        customer_notes: formData.customerNotes || null,
        pickup_requested: formData.pickupRequested,
        items: formData.selectedItems.map(item => {
          const details = formData.itemDetails[item.itemId] || {};
          return {
            product_name: item.name,
            product_sku: item.sku,
            quantity: item.quantity,
            reason: details.reason || 'other',
            reason_detail: details.reasonDetail || details.notes || null,
            condition: details.grade || 'C',
          };
        }),
      };

      if (onSubmit) {
        await onSubmit(payload);
      }
      toast.success('Retoure erfolgreich erstellt!');
      onClose();
    } catch (err) {
      toast.error(err.message || 'Fehler beim Erstellen der Retoure.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <StepOrderSelect formData={formData} updateFormData={updateFormData} errors={errors} />;
      case 2:
        return <StepItemsSelect formData={formData} updateFormData={updateFormData} errors={errors} />;
      case 3:
        return <StepReturnDetails formData={formData} updateFormData={updateFormData} errors={errors} />;
      case 4:
        return <StepConfirmation formData={formData} updateFormData={updateFormData} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Neue Retoure erstellen</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 border-b border-gray-50">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      currentStep > step.id
                        ? 'bg-green-500 text-white'
                        : currentStep === step.id
                        ? 'bg-primary-600 text-white ring-4 ring-primary-100'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {currentStep > step.id ? <Check className="h-5 w-5" /> : step.id}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${
                    currentStep >= step.id ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 mt-[-16px] transition-colors duration-300 ${
                    currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {renderStep()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={currentStep === 1 ? onClose : handlePrev}
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            {currentStep === 1 ? 'Abbrechen' : 'Zur\u00fcck'}
          </button>

          {currentStep < 4 ? (
            <button onClick={handleNext} className="btn-primary flex items-center gap-2">
              Weiter
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Wird gesendet...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Retoure absenden
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
