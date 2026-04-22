/**
 * prompts/classifier.js
 * ─────────────────────────────────────────────────
 * Stage 1 of the Gemini pipeline: Meeting Type Classifier.
 *
 * Given a raw transcript, this prompt classifies the meeting
 * into one of a fixed set of types. This classification drives
 * which extraction prompt is used in Stage 2.
 *
 * Design decision: We use a closed enum of meeting types rather
 * than free-form classification to keep downstream prompts deterministic.
 */

const MEETING_TYPES = [
  'standup',
  'sprint_planning',
  'retrospective',
  'one_on_one',
  'brainstorming',
  'client_call',
  'interview',
  'all_hands',
  'design_review',
  'incident_postmortem',
  'general',
];

/**
 * Build the classifier prompt.
 * @param {string} transcript – the full meeting transcript (speaker-labelled)
 * @returns {string} – complete prompt for Gemini
 */
const buildClassifierPrompt = (transcript) => {
  return `You are a meeting classification engine. Your ONLY job is to determine what type of meeting this transcript represents.

Analyze the following meeting transcript and classify it into EXACTLY ONE of these categories:

${MEETING_TYPES.map((t) => `- ${t}`).join('\n')}

Rules:
1. If the meeting doesn't clearly fit any specific type, classify as "general"
2. Base your classification on the CONTENT and STRUCTURE of the conversation, not just keywords
3. A standup typically has brief status updates from multiple people (what I did, what I'll do, blockers)
4. A sprint_planning involves estimating and assigning work items
5. A retrospective discusses what went well, what didn't, and improvements
6. A one_on_one is between exactly 2 people, often manager + report
7. A brainstorming involves ideation, exploring multiple options
8. A client_call involves external stakeholders, deliverables, timelines
9. An interview involves questions about experience, skills, culture fit
10. An all_hands is a large team/company update
11. A design_review discusses architecture, UI/UX, or technical design
12. An incident_postmortem reviews a production issue — timeline, root cause, action items

Respond with ONLY a JSON object in this exact format:
{
  "meeting_type": "<one of the types above>",
  "confidence": <number 0.0-1.0>,
  "reasoning": "<one sentence explaining your classification>"
}

TRANSCRIPT:
---
${transcript}
---`;
};

module.exports = { buildClassifierPrompt, MEETING_TYPES };
