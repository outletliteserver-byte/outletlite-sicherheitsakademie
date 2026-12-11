const dimensions = ['legal', 'translation', 'diacritics', 'education'];
const scopes = ['questions', 'oral', 'unterrichtung', 'learning', 'vocabulary', 'ui', 'audio', 'rendering'];

function isReviewed(review) {
  return review && review.status === 'REVIEWED' &&
    typeof review.reviewer === 'string' && review.reviewer.trim() &&
    !/assistant vocalization with text-identity guard/i.test(review.reviewer) &&
    Array.isArray(review.evidence) && review.evidence.some(e => typeof e === 'string' && e.trim());
}

// Administrative gate only: evidence references do not prove review quality.
export function assessAcceptance(queue) {
  const issues = [];
  if (!Array.isArray(queue?.items) || !queue.items.length) issues.push('no review entries');
  for (const item of queue?.items ?? []) {
    for (const dimension of dimensions) {
      if (!isReviewed(item[dimension])) issues.push(`${item.id}: ${dimension} not accepted`);
    }
  }
  for (const scope of scopes) {
    if (!isReviewed(queue?.acceptanceScope?.[scope])) issues.push(`scope ${scope} not accepted`);
  }
  return issues;
}
