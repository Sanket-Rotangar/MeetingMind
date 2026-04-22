/**
 * prompts/exporter.js
 * ─────────────────────────────────────────────────
 * Stage 3 of the Gemini pipeline: On-demand export generators.
 *
 * These prompts take already-extracted meeting data and re-format
 * it for a specific output channel (email, Notion, Slack, agenda).
 *
 * Design decision: We pass the extracted_data JSON (not the raw
 * transcript) because the hard work of extraction is done. The
 * exporter's job is purely formatting and tone adjustment.
 */

const EXPORT_PROMPTS = {
  /**
   * Email draft — professional, ready to send to attendees.
   * Accepts optional personalization context for company-branded drafts.
   */
  email: (extractedData, meetingType, personalization = null) => {
    // Build personalization section if provided
    let personalizationBlock = '';
    if (personalization) {
      const parts = [];
      if (personalization.companyName) {
        parts.push(`- Company name: ${personalization.companyName}`);
      }
      if (personalization.senderName) {
        parts.push(`- Sender name (sign off as): ${personalization.senderName}`);
      }
      if (personalization.emailTone) {
        parts.push(`- Tone: ${personalization.emailTone}`);
      }
      if (personalization.additionalNotes) {
        parts.push(`- Additional context/notes from the user: ${personalization.additionalNotes}`);
      }
      if (personalization.templateText) {
        parts.push(`\n--- COMPANY EMAIL TEMPLATE (match this style, structure, and branding) ---\n${personalization.templateText}\n--- END TEMPLATE ---`);
      }
      if (parts.length > 0) {
        personalizationBlock = `\n\nPERSONALIZATION CONTEXT (use this to tailor the email):\n${parts.join('\n')}\n`;
      }
    }

    return `You are a professional email writer. Generate a meeting follow-up email based on the extracted meeting data below.

Meeting type: ${meetingType}
${personalizationBlock}
The email should:
1. Have a clear, professional subject line
2. Open with a brief greeting and meeting summary
3. List key decisions made (as bullet points)
4. List action items with assignees and deadlines in a clear table format
5. Mention any open questions or follow-ups needed
6. Close professionally with the sender name if provided
7. Be ready to copy-paste and send — no placeholders like [YOUR NAME]
8. If a company template was provided, match its tone, formatting, and structure closely
9. If a specific tone was requested, write the entire email in that tone

Respond with ONLY a JSON object:
{
  "subject": "<email subject line>",
  "body": "<full email body in plain text with line breaks>"
}

MEETING DATA:
${JSON.stringify(extractedData, null, 2)}`;
  },

  /**
   * Notion format — structured with headers, toggles, databases
   */
  notion: (extractedData, meetingType) => `You are a Notion document formatter. Convert the extracted meeting data into a well-structured Notion-style document using Markdown.

Meeting type: ${meetingType}

Format rules:
1. Use # for the meeting title
2. Use a metadata block (Date, Type, Participants, Sentiment)
3. Use ## for major sections (Summary, Decisions, Action Items, etc.)
4. Use checkbox syntax - [ ] for action items
5. Use callout blocks (> ⚠️ for warnings, > 💡 for insights, > ✅ for decisions)
6. Use tables where appropriate (action items table with Task | Assignee | Deadline | Priority)
7. Include any type-specific sections (standup updates, retro categories, etc.)
8. Make it beautiful and scannable — this will be pasted directly into Notion

Respond with ONLY a JSON object:
{
  "title": "<document title>",
  "content": "<full markdown content>"
}

MEETING DATA:
${JSON.stringify(extractedData, null, 2)}`,

  /**
   * Slack message — concise, emoji-rich, channel-friendly
   */
  slack: (extractedData, meetingType) => `You are a Slack message formatter. Convert the extracted meeting data into a concise Slack message suitable for posting in a team channel.

Meeting type: ${meetingType}

Format rules:
1. Start with a bold title and relevant emoji
2. Keep it concise — Slack messages should be scannable
3. Use Slack formatting: *bold*, _italic_, \`code\`, bullet points with •
4. Use emoji productively: ✅ decisions, 📋 action items, ❓ open questions, 🔥 urgent items
5. Action items should tag assignees (use @name format)
6. Keep total length under 2000 characters if possible
7. End with a one-line TLDR

Respond with ONLY a JSON object:
{
  "message": "<full slack message>"
}

MEETING DATA:
${JSON.stringify(extractedData, null, 2)}`,

  /**
   * Follow-up agenda — generates the agenda for the NEXT meeting
   */
  agenda: (extractedData, meetingType) => `You are a meeting planner. Based on the extracted data from a completed meeting, generate a follow-up meeting agenda.

Meeting type: ${meetingType}

The follow-up agenda should:
1. Have a clear title indicating it's a follow-up
2. Include time allocations for each agenda item (e.g., "5 min", "15 min")
3. Start with a review of action items from this meeting
4. Include unresolved open questions as discussion items
5. Add any follow-up topics that naturally arise from the meeting content
6. End with an open discussion / parking lot section
7. Total agenda should be realistic (30-60 min depending on content)

Respond with ONLY a JSON object:
{
  "title": "<agenda title>",
  "estimated_duration": "<total time>",
  "agenda_items": [
    {
      "item": "<agenda item title>",
      "duration": "<time allocation>",
      "description": "<brief description>",
      "owner": "<who leads this item — if applicable>"
    }
  ],
  "pre_meeting_prep": ["<things attendees should prepare>"]
}

MEETING DATA:
${JSON.stringify(extractedData, null, 2)}`,
};

/**
 * Build an export prompt for a given format.
 * @param {string} format – one of: email, notion, slack, agenda
 * @param {object} extractedData – the full extracted_data JSON from Stage 2
 * @param {string} meetingType – the meeting type classification
 * @param {object|null} personalization – optional personalization context (email only)
 * @returns {string} – complete prompt for OpenAI
 */
const buildExportPrompt = (format, extractedData, meetingType, personalization = null) => {
  const promptBuilder = EXPORT_PROMPTS[format];
  if (!promptBuilder) {
    throw new Error(`Unknown export format: "${format}". Valid formats: ${Object.keys(EXPORT_PROMPTS).join(', ')}`);
  }
  // Only email uses personalization; other formats ignore it
  return promptBuilder(extractedData, meetingType, personalization);
};

const VALID_EXPORT_FORMATS = Object.keys(EXPORT_PROMPTS);

module.exports = { buildExportPrompt, VALID_EXPORT_FORMATS };
