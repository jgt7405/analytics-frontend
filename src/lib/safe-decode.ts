// decodeURIComponent throws URIError on a stray "%" or bad UTF-8, which in a
// page or hook takes the whole page down (Dec 23-24: /basketball/schedule/
// and /basketball/cwv/ crashed on malformed ?conf= links). Values that can't
// be decoded are returned as they are; callers already treat an unknown
// conference or team as "not found".
export function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
