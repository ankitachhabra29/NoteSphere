const STOP_WORDS = new Set([
  "a", "about", "after", "all", "am", "an", "and", "are", "as", "at",
  "be", "because", "been", "before", "being", "but", "by", "can", "could",
  "did", "do", "does", "for", "from", "had", "has", "have", "he", "her",
  "here", "him", "his", "how", "i", "if", "in", "into", "is", "it", "its",
  "me", "more", "most", "my", "no", "not", "of", "on", "or", "our", "please",
  "she", "so", "some", "than", "that", "the", "their", "them", "there",
  "these", "they", "this", "those", "to", "us", "was", "we", "were", "what",
  "when", "where", "which", "who", "why", "will", "with", "would", "you",
  "your",
]);

function normalizeToken(token) {
  if (token.length > 5 && token.endsWith("ies")) {
    return `${token.slice(0, -3)}y`;
  }

  if (token.length > 5 && (token.endsWith("ing") || token.endsWith("ed"))) {
    const stem = token.slice(0, token.endsWith("ing") ? -3 : -2);
    return stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]
      ? stem.slice(0, -1)
      : stem;
  }

  if (token.length > 5 && ["ches", "shes", "sses", "xes", "zes"].some((suffix) => token.endsWith(suffix))) {
    return token.slice(0, -2);
  }

  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) {
    return token.slice(0, -1);
  }

  return token;
}

function tokenize(value) {
  return (String(value || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .map(normalizeToken);
}

function getRelevantExcerpt(body, queryTerms) {
  const text = String(body || "");
  const maxLength = 4000;
  if (text.length <= maxLength) return text;

  const wordPattern = /[\p{L}\p{N}]+/gu;
  let match;
  let matchPosition = -1;

  while ((match = wordPattern.exec(text))) {
    if (queryTerms.includes(normalizeToken(match[0].toLowerCase()))) {
      matchPosition = match.index;
      break;
    }
  }

  const start = matchPosition < 0
    ? 0
    : Math.max(0, matchPosition - Math.floor(maxLength / 3));
  const end = Math.min(text.length, start + maxLength);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

export function rankDocuments(documents, question, limit = 8) {
  const queryTerms = [...new Set(tokenize(question))]
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));

  if (queryTerms.length === 0 || documents.length === 0) return [];

  const indexed = documents.map((document) => {
    const titleTokens = tokenize(document.title);
    const bodyTokens = tokenize(document.body);
    const tagTokens = tokenize((document.tags || []).join(" "));
    return { ...document, titleTokens, bodyTokens, tagTokens };
  });
  const documentFrequency = new Map(
    queryTerms.map((term) => [
      term,
      indexed.filter((document) =>
        document.titleTokens.includes(term) ||
        document.bodyTokens.includes(term) ||
        document.tagTokens.includes(term)
      ).length,
    ])
  );
  const averageBodyLength = indexed.reduce(
    (total, document) => total + document.bodyTokens.length,
    0
  ) / indexed.length;

  return indexed
    .map((document) => {
      const score = queryTerms.reduce((total, term) => {
        const frequency = document.bodyTokens.filter((token) => token === term).length;
        const titleMatch = document.titleTokens.includes(term);
        const tagMatch = document.tagTokens.includes(term);
        const frequencyAcrossDocuments = documentFrequency.get(term);
        const inverseFrequency = Math.log(
          1 + (indexed.length - frequencyAcrossDocuments + 0.5) /
            (frequencyAcrossDocuments + 0.5)
        );
        const lengthNormalization = averageBodyLength
          ? 1.2 * (1 - 0.75 + 0.75 * document.bodyTokens.length / averageBodyLength)
          : 0;
        const bodyScore = frequency
          ? inverseFrequency * frequency * 2.2 / (frequency + lengthNormalization)
          : 0;

        return total +
          bodyScore +
          (titleMatch ? inverseFrequency * 2.5 : 0) +
          (tagMatch ? inverseFrequency * 1.5 : 0);
      }, 0);

      return {
        ...document,
        score,
        excerpt: getRelevantExcerpt(document.body, queryTerms),
      };
    })
    .filter((document) => document.score > 0)
    .sort((a, b) =>
      b.score - a.score ||
      new Date(b.updatedAt) - new Date(a.updatedAt)
    )
    .slice(0, limit);
}
