
const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were",
  "with", "and", "or", "in", "on", "at", "near",
  "of", "for", "to", "it", "this", "that", "my",
  "i", "have", "has", "had", "found", "lost",
  "item", "something", "someone", "possibly"
]);

const COLORS = new Set([
  "black", "white", "red", "blue", "green",
  "yellow", "orange", "purple", "pink", "brown",
  "gray", "grey", "silver", "gold", "beige",
  "navy", "teal"
]);

// Normalize text before comparing it
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ");
}

// Convert title and description into useful keywords
function getKeywords(report) {
  const text = normalizeText(
    `${report.title || ""} ${report.description || ""}`
  );

  return new Set(
    text.split(" ").filter((word) =>
      word.length > 1 &&
      !STOP_WORDS.has(word) &&
      !COLORS.has(word)
    )
  );
}

// Calculate similarity using the Dice coefficient
function calculateSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) {
    return 0;
  }

  let common = 0;

  for (const word of setA) {
    if (setB.has(word)) {
      common++;
    }
  }

  return (2 * common) / (setA.size + setB.size);
}

// Detect colors from the title, description or color field
function getColors(report) {
  const text = normalizeText(
    `${report.color || ""} ${report.title || ""} ${report.description || ""}`
  );

  const words = text.split(" ");
  const foundColors = new Set();

  for (const word of words) {
    if (COLORS.has(word)) {
      // Treat grey and gray as the same color
      foundColors.add(word === "grey" ? "gray" : word);
    }
  }

  return foundColors;
}

// Convert a report date into a valid UTC timestamp
function parseDate(value) {
  const dateString = String(value || "").slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return timestamp;
}

// Calculate points based on date proximity
function calculateDateScore(dateA, dateB) {
  const timestampA = parseDate(dateA);
  const timestampB = parseDate(dateB);

  if (timestampA === null || timestampB === null) {
    return { score: 0, daysDifference: null };
  }

  const daysDifference = Math.abs(timestampA - timestampB) /
    (1000 * 60 * 60 * 24);

  let score = 0;

  if (daysDifference <= 1) {
    score = 10;
  } else if (daysDifference <= 3) {
    score = 8;
  } else if (daysDifference <= 7) {
    score = 5;
  } else if (daysDifference <= 14) {
    score = 2;
  }

  return { score, daysDifference };
}

// Main matching function
export function scoreReports(reportA, reportB) {

  const typeA = normalizeText(reportA.type);
  const typeB = normalizeText(reportB.type);

  // Only Lost and Found reports can match
  const oppositeTypes =
    (typeA === "lost" && typeB === "found") ||
    (typeA === "found" && typeB === "lost");

  const sameReport =
    reportA.id != null &&
    reportB.id != null &&
    String(reportA.id) === String(reportB.id);

  if (!oppositeTypes || sameReport) {
    return {
      isCompatible: false,
      score: 0,
      reasons: [],
      breakdown: {
        category: 0,
        keywords: 0,
        color: 0,
        location: 0,
        date: 0
      }
    };
  }

  // 1. Category: maximum 30 points
  const categoryA = normalizeText(
    reportA.category || reportA.category_name
  );

  const categoryB = normalizeText(
    reportB.category || reportB.category_name
  );

  const categoryScore =
    categoryA && categoryA === categoryB ? 30 : 0;

  // 2. Keywords: maximum 30 points
  const keywordSimilarity = calculateSimilarity(
    getKeywords(reportA),
    getKeywords(reportB)
  );

  const keywordScore = Math.round(keywordSimilarity * 30);

  // 3. Color: maximum 10 points
  const colorsA = getColors(reportA);
  const colorsB = getColors(reportB);

  const commonColors = [...colorsA].filter(
    (color) => colorsB.has(color)
  );

  const colorScore = commonColors.length > 0 ? 10 : 0;

  // 4. Location: maximum 20 points
  const locationA = normalizeText(reportA.location);
  const locationB = normalizeText(reportB.location);

  let locationScore = 0;

  if (locationA && locationA === locationB) {
    locationScore = 20;
  } else {
    const locationSimilarity = calculateSimilarity(
      new Set(locationA.split(" ").filter(Boolean)),
      new Set(locationB.split(" ").filter(Boolean))
    );

    locationScore = Math.round(locationSimilarity * 20);
  }

  // 5. Date proximity: maximum 10 points
  const dateResult = calculateDateScore(
    reportA.event_date || reportA.date,
    reportB.event_date || reportB.date
  );

  const dateScore = dateResult.score;

  // Calculate final score
  const score = Math.min(
    100,
    categoryScore +
    keywordScore +
    colorScore +
    locationScore +
    dateScore
  );

  // Explain why reports match
  const reasons = [];

  if (categoryScore > 0) {
    reasons.push("Same category (+30)");
  }

  if (keywordScore > 0) {
    reasons.push(`Description keywords (+${keywordScore})`);
  }

  if (colorScore > 0) {
    reasons.push(
      `Matching color: ${commonColors.join(", ")} (+10)`
    );
  }

  if (locationScore > 0) {
    reasons.push(`Location similarity (+${locationScore})`);
  }

  if (dateScore > 0) {
    reasons.push(
      `Dates are ${dateResult.daysDifference} day(s) apart (+${dateScore})`
    );
  }

  return {
    isCompatible: true,
    score,
    reasons,
    breakdown: {
      category: categoryScore,
      keywords: keywordScore,
      color: colorScore,
      location: locationScore,
      date: dateScore
    }
  };
}

// Minimum score for a potential match
export const MATCH_THRESHOLD = 50;
