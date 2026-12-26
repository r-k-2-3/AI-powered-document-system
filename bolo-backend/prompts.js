// These instructions keep summaries and answers tied to the uploaded document.
export const summaryPrompt = (text) => `Read this document and return only valid JSON with this shape:
{"summary":"A short summary in 2-4 sentences","keyFacts":[{"label":"Short label","value":"Fact from the document"}],"language":"BCP-47 language code such as en-IN or hi-IN"}
Use the document's language for the summary and facts. Include up to 8 useful facts. Do not add facts that are not stated in the document.

DOCUMENT TEXT:
${text}`;

export const answerPrompt = (text, question) => `Answer only from the document text below. Do not use outside knowledge or guess. Reply in the same language as the user's question. Keep the answer short and clear. If the answer is not stated in the document, reply exactly: "I could not find this in your document."

DOCUMENT TEXT:
${text}

USER QUESTION:
${question}`;
