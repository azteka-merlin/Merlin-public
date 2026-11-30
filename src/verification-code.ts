export function updateVerificationDigit(value: string, index: number, input: string) {
  const typed = input.replace(/\D/g, "");
  // Mobile one-time-code autofill can arrive in any focused cell.
  if (typed.length >= 6) return { value: typed.slice(0, 6), focus: 5 };
  const chars = value.padEnd(6, " ").slice(0, 6).split("");
  chars[index] = typed.slice(-1) || " ";
  // Keep empty positions so editing a digit never shifts the remaining code.
  return { value: chars.join("").trimEnd(), focus: typed ? Math.min(5, index + 1) : index };
}
