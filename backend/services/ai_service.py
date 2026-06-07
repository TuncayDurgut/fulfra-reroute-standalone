"""
AI Service - Return Classification & Analysis

Current: Rule-based classification system
Future: Claude API integration for advanced analysis

Claude Integration Guide:
1. Install: pip install anthropic
2. Set ANTHROPIC_API_KEY in environment
3. Uncomment the Claude functions below
4. Replace rule_based_classify with claude_classify in the main classify function

Capabilities planned:
- Photo analysis via Claude Vision (Supabase Storage URL -> Claude)
- Customer notes sentiment analysis
- Return pattern detection
- Fraud detection
"""
import os
import logging
from datetime import datetime
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

# ============================================================
# RULE-BASED CLASSIFICATION (Active)
# ============================================================

CLASSIFICATION_RULES = [
    {
        'grades': ['A', 'B'],
        'conditions': ['Neu', 'Wie neu', 'Originalverpackt'],
        'action': 'auto_approve',
        'label': 'Automatisch genehmigen',
        'confidence': 95,
        'reasoning': 'Artikel in neuwertigem Zustand. Vollst\u00e4ndige Erstattung empfohlen.',
    },
    {
        'grades': ['A', 'B'],
        'conditions': ['Gebraucht', 'Leichte Gebrauchsspuren'],
        'action': 'auto_approve',
        'label': 'Genehmigen mit Pr\u00fcfung',
        'confidence': 85,
        'reasoning': 'Artikel in gutem Zustand. Erstattung nach Sichtpr\u00fcfung empfohlen.',
    },
    {
        'grades': ['C', 'D'],
        'conditions': ['Gebraucht', 'Leichte Gebrauchsspuren'],
        'action': 'manual_review',
        'label': 'Manuelle Pr\u00fcfung erforderlich',
        'confidence': 70,
        'reasoning': 'Deutliche Gebrauchsspuren. Manuelle Bewertung f\u00fcr Teilerstattung empfohlen.',
    },
    {
        'grades': ['C', 'D'],
        'conditions': ['Defekt', 'Besch\u00e4digt', 'Stark besch\u00e4digt'],
        'action': 'partial_refund',
        'label': 'Teilerstattung empfohlen',
        'confidence': 75,
        'reasoning': 'Artikel besch\u00e4digt. Teilerstattung basierend auf Restwert empfohlen.',
    },
    {
        'grades': ['E', 'F'],
        'conditions': ['Defekt', 'Besch\u00e4digt', 'Stark besch\u00e4digt', 'Nicht funktionsf\u00e4hig'],
        'action': 'reject',
        'label': 'Ablehnung empfohlen',
        'confidence': 90,
        'reasoning': 'Artikel stark besch\u00e4digt. Retoure sollte abgelehnt werden.',
    },
]


def rule_based_classify(grade: str, condition: str, reason: str = '') -> Dict[str, Any]:
    """Classify a return using rule-based system."""
    best_match = None

    for rule in CLASSIFICATION_RULES:
        grade_match = grade.upper() in rule['grades']
        condition_match = any(
            c.lower() in condition.lower() for c in rule['conditions']
        )
        if grade_match and condition_match:
            best_match = rule
            break
        if grade_match and not best_match:
            best_match = rule

    if not best_match:
        best_match = {
            'action': 'manual_review',
            'label': 'Manuelle Pr\u00fcfung erforderlich',
            'confidence': 50,
            'reasoning': 'Keine eindeutige Regel gefunden.',
        }

    return {
        'action': best_match['action'],
        'label': best_match['label'],
        'confidence': min(99, max(10, best_match['confidence'])),
        'reasoning': best_match['reasoning'],
        'source': 'rule_based',
        'timestamp': datetime.utcnow().isoformat(),
    }


# ============================================================
# CLAUDE API INTEGRATION (Future - Uncomment when ready)
# ============================================================

# import anthropic
#
# CLAUDE_MODEL = "claude-sonnet-4-20250514"
#
# def get_claude_client():
#     """Initialize Claude client."""
#     api_key = os.environ.get('ANTHROPIC_API_KEY')
#     if not api_key:
#         raise ValueError("ANTHROPIC_API_KEY not set")
#     return anthropic.Anthropic(api_key=api_key)
#
#
# async def claude_classify(grade: str, condition: str, reason: str,
#                           notes: str = '', photo_urls: list = None) -> Dict[str, Any]:
#     """Classify return using Claude API with optional photo analysis."""
#     client = get_claude_client()
#
#     # Build message content
#     content = []
#
#     # Add photos for vision analysis if available
#     if photo_urls:
#         for url in photo_urls[:3]:  # Max 3 photos
#             content.append({
#                 "type": "image",
#                 "source": {
#                     "type": "url",
#                     "url": url,  # Supabase Storage URL
#                 }
#             })
#
#     # Add text prompt
#     content.append({
#         "type": "text",
#         "text": f"""Analysiere diese Retoure und gib eine Empfehlung:
#
# Grade: {grade}
# Zustand: {condition}
# Retourengrund: {reason}
# Kundennotizen: {notes or 'Keine'}
#
# Antworte im JSON-Format:
# {{
#   "action": "auto_approve|manual_review|partial_refund|reject",
#   "label": "Kurze Beschreibung der Empfehlung",
#   "confidence": 0-100,
#   "reasoning": "Ausf\u00fchrliche Begr\u00fcndung auf Deutsch"
# }}"""
#     })
#
#     response = client.messages.create(
#         model=CLAUDE_MODEL,
#         max_tokens=500,
#         messages=[{"role": "user", "content": content}]
#     )
#
#     # Parse response
#     import json
#     result = json.loads(response.content[0].text)
#     result['source'] = 'claude_ai'
#     result['timestamp'] = datetime.utcnow().isoformat()
#     return result
#
#
# async def analyze_customer_sentiment(notes: str) -> Dict[str, Any]:
#     """Analyze customer notes for sentiment."""
#     client = get_claude_client()
#     response = client.messages.create(
#         model=CLAUDE_MODEL,
#         max_tokens=200,
#         messages=[{
#             "role": "user",
#             "content": f"Analysiere die Stimmung dieser Kundennotiz (positiv/neutral/negativ) "
#                        f"und gib eine kurze Zusammenfassung: {notes}"
#         }]
#     )
#     return {
#         'analysis': response.content[0].text,
#         'source': 'claude_sentiment',
#     }


# ============================================================
# MAIN CLASSIFY FUNCTION
# ============================================================

def classify_return(grade: str, condition: str, reason: str = '',
                    notes: str = '', photo_urls: list = None) -> Dict[str, Any]:
    """
    Main classification entry point.
    Currently uses rule-based system.
    Switch to claude_classify when API key is configured.
    """
    # Future: Check if Claude API is available
    # if os.environ.get('ANTHROPIC_API_KEY'):
    #     return await claude_classify(grade, condition, reason, notes, photo_urls)

    return rule_based_classify(grade, condition, reason)
