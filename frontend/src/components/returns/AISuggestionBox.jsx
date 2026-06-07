/**
 * AISuggestionBox - AI-powered return classification suggestion
 * Shows recommended action, confidence score, and reasoning
 */
import { useState, useEffect } from 'react';
import { Brain, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { classifyReturn } from '../../services/aiService';

export default function AISuggestionBox({ returnItem }) {
  const [suggestion, setSuggestion] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!returnItem) return;
    setLoading(true);
    // Simulate slight delay for "AI processing"
    const timer = setTimeout(() => {
      const result = classifyReturn(returnItem);
      setSuggestion(result);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [returnItem?.grade, returnItem?.condition, returnItem?.reason]);

  if (!returnItem) return null;

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-200 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="animate-pulse">
            <Brain className="h-6 w-6 text-primary-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary-700">KI-Analyse läuft...</p>
            <p className="text-xs text-primary-500">Retoure wird bewertet</p>
          </div>
        </div>
      </div>
    );
  }

  if (!suggestion) return null;

  const confidenceColor = suggestion.confidence >= 80 ? 'text-green-600' :
    suggestion.confidence >= 60 ? 'text-yellow-600' : 'text-red-600';

  const actionColors = {
    auto_approve: 'bg-green-50 border-green-200',
    manual_review: 'bg-yellow-50 border-yellow-200',
    partial_refund: 'bg-orange-50 border-orange-200',
    reject: 'bg-red-50 border-red-200',
  };

  return (
    <div className={`border rounded-xl p-4 ${actionColors[suggestion.action] || 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="text-2xl">{suggestion.icon}</div>
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary-500" />
              <span className="text-xs font-medium text-primary-600 uppercase tracking-wide">KI-Empfehlung</span>
            </div>
            <p className="text-base font-semibold text-gray-900 mt-1">{suggestion.label}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className={`text-sm font-medium ${confidenceColor}`}>
                Konfidenz: {suggestion.confidence}%
              </span>
              <span className="text-xs text-gray-400">
                {suggestion.source === 'rule_based' ? 'Regelbasiert' : 'KI-Modell'}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-400 hover:text-gray-600"
        >
          {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-gray-200/50">
          <p className="text-sm text-gray-700">{suggestion.reasoning}</p>
          <div className="mt-3 flex gap-2">
            <button className="btn-primary text-xs py-1.5 px-3">
              Empfehlung übernehmen
            </button>
            <button className="btn-secondary text-xs py-1.5 px-3">
              Manuell entscheiden
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
