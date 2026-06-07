/**
 * AI Service - Rule-based return classification
 * Future: Claude API integration for advanced analysis
 */

// Rule-based classification rules
const CLASSIFICATION_RULES = [
  {
    conditions: { grades: ['A', 'B'], conditions: ['Neu', 'Wie neu', 'Originalverpackt'] },
    action: 'auto_approve',
    label: 'Automatisch genehmigen',
    icon: '✅',
    confidence: 95,
    reasoning: 'Artikel in neuwertigem Zustand (Grade A/B) mit Originalverpackung. Vollständige Erstattung empfohlen.',
  },
  {
    conditions: { grades: ['A', 'B'], conditions: ['Gebraucht', 'Leichte Gebrauchsspuren'] },
    action: 'auto_approve',
    label: 'Genehmigen mit Prüfung',
    icon: '✅',
    confidence: 85,
    reasoning: 'Artikel in gutem Zustand mit leichten Gebrauchsspuren. Erstattung nach kurzer Sichtprüfung empfohlen.',
  },
  {
    conditions: { grades: ['C', 'D'], conditions: ['Gebraucht', 'Leichte Gebrauchsspuren'] },
    action: 'manual_review',
    label: 'Manuelle Prüfung erforderlich',
    icon: '🔍',
    confidence: 70,
    reasoning: 'Artikel mit deutlichen Gebrauchsspuren (Grade C/D). Manuelle Bewertung für Teilerstattung empfohlen.',
  },
  {
    conditions: { grades: ['C', 'D'], conditions: ['Defekt', 'Beschädigt', 'Stark beschädigt'] },
    action: 'partial_refund',
    label: 'Teilerstattung empfohlen',
    icon: '⚠️',
    confidence: 75,
    reasoning: 'Artikel beschädigt oder defekt (Grade C/D). Teilerstattung basierend auf Restwert empfohlen.',
  },
  {
    conditions: { grades: ['E', 'F'], conditions: ['Defekt', 'Beschädigt', 'Stark beschädigt', 'Nicht funktionsfähig'] },
    action: 'reject',
    label: 'Ablehnung empfohlen',
    icon: '❌',
    confidence: 90,
    reasoning: 'Artikel stark beschädigt oder nicht funktionsfähig (Grade E/F). Retoure sollte abgelehnt oder nur minimale Erstattung gewährt werden.',
  },
];

// Return reason impact modifiers
const REASON_MODIFIERS = {
  'Falsche Größe': { confidenceBoost: 5, note: 'Größenproblem - Artikel wahrscheinlich unbenutzt.' },
  'Nicht wie beschrieben': { confidenceBoost: 0, note: 'Produktbeschreibung prüfen.' },
  'Defekt bei Lieferung': { confidenceBoost: 10, note: 'Transportschaden - volle Erstattung wahrscheinlich.' },
  'Qualitätsmangel': { confidenceBoost: -5, note: 'Qualitätsprüfung erforderlich.' },
  'Gefällt nicht': { confidenceBoost: 0, note: 'Standardretoure ohne besondere Umstände.' },
  'Doppelt bestellt': { confidenceBoost: 10, note: 'Doppelbestellung - Artikel wahrscheinlich ungeöffnet.' },
};

/**
 * Classify a return based on rules
 * @param {Object} returnItem - { grade, condition, reason, notes }
 * @returns {Object} classification result
 */
export function classifyReturn(returnItem) {
  const { grade = 'C', condition = 'Gebraucht', reason = '' } = returnItem;

  // Find matching rule
  let bestMatch = null;
  for (const rule of CLASSIFICATION_RULES) {
    const gradeMatch = rule.conditions.grades.includes(grade);
    const conditionMatch = rule.conditions.conditions.some(
      c => condition.toLowerCase().includes(c.toLowerCase())
    );
    if (gradeMatch && conditionMatch) {
      bestMatch = rule;
      break;
    }
    if (gradeMatch && !bestMatch) {
      bestMatch = rule;
    }
  }

  // Default fallback
  if (!bestMatch) {
    bestMatch = {
      action: 'manual_review',
      label: 'Manuelle Prüfung erforderlich',
      icon: '🔍',
      confidence: 50,
      reasoning: 'Keine eindeutige Regel gefunden. Manuelle Bewertung empfohlen.',
    };
  }

  // Apply reason modifier
  const modifier = REASON_MODIFIERS[reason] || { confidenceBoost: 0, note: '' };
  const finalConfidence = Math.min(99, Math.max(10, bestMatch.confidence + modifier.confidenceBoost));

  return {
    action: bestMatch.action,
    label: bestMatch.label,
    icon: bestMatch.icon,
    confidence: finalConfidence,
    reasoning: bestMatch.reasoning + (modifier.note ? ` ${modifier.note}` : ''),
    source: 'rule_based',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Batch classify multiple returns
 */
export function batchClassify(returns) {
  return returns.map(r => ({
    returnId: r.id,
    ...classifyReturn(r),
  }));
}

export default { classifyReturn, batchClassify };
