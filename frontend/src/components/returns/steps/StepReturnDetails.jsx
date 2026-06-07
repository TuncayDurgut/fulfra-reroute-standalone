/**
 * Step 3: Return Details - Reason, Grade, Photos, Notes per item
 */
import { useState, useRef } from 'react';
import { Upload, X, Camera, ChevronDown, ChevronUp } from 'lucide-react';
import { RETURN_REASONS, GRADES, GRADE_COLORS } from '../../../data/returnReasons';

export default function StepReturnDetails({ formData, updateFormData, errors }) {
  const [expandedItem, setExpandedItem] = useState(
    formData.selectedItems[0]?.itemId || null
  );

  const updateItemDetail = (itemId, field, value) => {
    const current = formData.itemDetails[itemId] || {};
    updateFormData({
      itemDetails: {
        ...formData.itemDetails,
        [itemId]: { ...current, [field]: value },
      },
    });
  };

  const handlePhotoUpload = (itemId, files) => {
    const current = formData.itemDetails[itemId]?.photos || [];
    const newPhotos = Array.from(files).slice(0, 5 - current.length).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
    }));
    updateItemDetail(itemId, 'photos', [...current, ...newPhotos]);
  };

  const removePhoto = (itemId, index) => {
    const current = formData.itemDetails[itemId]?.photos || [];
    URL.revokeObjectURL(current[index]?.preview);
    updateItemDetail(itemId, 'photos', current.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Retourendetails</h3>
        <p className="text-sm text-gray-500 mt-1">
          Geben Sie f\u00fcr jeden Artikel den Grund, Zustand und optionale Fotos an.
        </p>
      </div>

      <div className="space-y-4">
        {formData.selectedItems.map((item) => {
          const details = formData.itemDetails[item.itemId] || {};
          const isExpanded = expandedItem === item.itemId;
          const hasError = errors[`reason_${item.itemId}`] || errors[`grade_${item.itemId}`];

          return (
            <div
              key={item.itemId}
              className={`rounded-xl border-2 transition-all duration-200 ${
                hasError ? 'border-red-300 bg-red-50/30' : 'border-gray-200 bg-white'
              }`}
            >
              {/* Item header */}
              <button
                onClick={() => setExpandedItem(isExpanded ? null : item.itemId)}
                className="w-full flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-mono text-gray-400">
                    {item.sku?.slice(0, 4)}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">Menge: {item.quantity}</p>
                  </div>
                  {details.reason && details.grade && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${GRADE_COLORS[details.grade]?.bg} ${GRADE_COLORS[details.grade]?.text}`}>
                      Grade {details.grade}
                    </span>
                  )}
                </div>
                {isExpanded ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4">
                  {/* Reason */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Retourengrund <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={details.reason || ''}
                      onChange={(e) => {
                        const reason = RETURN_REASONS.find(r => r.code === e.target.value);
                        updateItemDetail(item.itemId, 'reason', e.target.value);
                        if (reason?.suggestedGrade && !details.grade) {
                          updateItemDetail(item.itemId, 'grade', reason.suggestedGrade);
                        }
                      }}
                      className="input-field"
                    >
                      <option value="">Bitte ausw\u00e4hlen...</option>
                      {RETURN_REASONS.map(r => (
                        <option key={r.code} value={r.code}>
                          {r.name} \u2013 {r.description}
                        </option>
                      ))}
                    </select>
                    {errors[`reason_${item.itemId}`] && (
                      <p className="text-xs text-red-600 mt-1">{errors[`reason_${item.itemId}`]}</p>
                    )}
                  </div>

                  {/* Grade */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Zustand / Grade <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {GRADES.map(g => {
                        const colors = GRADE_COLORS[g.code];
                        const isActive = details.grade === g.code;
                        return (
                          <button
                            key={g.code}
                            onClick={() => updateItemDetail(item.itemId, 'grade', g.code)}
                            className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                              isActive
                                ? `${colors.bg} ${colors.text} ${colors.border} ring-2 ${colors.ring}`
                                : 'border-gray-200 text-gray-600 hover:border-gray-300'
                            }`}
                          >
                            <span className="font-bold">{g.code}</span>
                            <span className="ml-1.5 text-xs">{g.description}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors[`grade_${item.itemId}`] && (
                      <p className="text-xs text-red-600 mt-1">{errors[`grade_${item.itemId}`]}</p>
                    )}
                  </div>

                  {/* Photos */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Fotos <span className="text-gray-400">(optional, max. 5)</span>
                    </label>
                    <PhotoUpload
                      photos={details.photos || []}
                      onUpload={(files) => handlePhotoUpload(item.itemId, files)}
                      onRemove={(idx) => removePhoto(item.itemId, idx)}
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Anmerkungen <span className="text-gray-400">(optional)</span>
                    </label>
                    <textarea
                      value={details.notes || ''}
                      onChange={(e) => updateItemDetail(item.itemId, 'notes', e.target.value)}
                      placeholder="Beschreiben Sie den Zustand oder das Problem..."
                      rows={3}
                      maxLength={1000}
                      className="input-field resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Photo upload sub-component
function PhotoUpload({ photos, onUpload, onRemove }) {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length) onUpload(files);
  };

  return (
    <div>
      {/* Drop zone */}
      {photos.length < 5 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-primary-400 bg-primary-50'
              : 'border-gray-300 hover:border-primary-300 hover:bg-gray-50'
          }`}
        >
          <Camera className="h-8 w-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600">
            <span className="font-medium text-primary-600">Klicken</span> oder Fotos hierher ziehen
          </p>
          <p className="text-xs text-gray-400 mt-1">JPG, PNG bis 10MB</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => onUpload(e.target.files)}
          />
        </div>
      )}

      {/* Preview */}
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-3 mt-3">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group">
              <img src={photo.preview} alt={photo.name} className="w-full h-full object-cover" />
              <button
                onClick={() => onRemove(idx)}
                className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
