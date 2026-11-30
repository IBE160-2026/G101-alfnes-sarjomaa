// One area's strings, Norwegian and English side by side. The types make every key exist in
// both: a missing or extra English key is a type error.
export function dict<K extends string>(d: {
  nb: Record<K, string>;
  en: NoInfer<Record<K, string>>;
}) {
  return d;
}
