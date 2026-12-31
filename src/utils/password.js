const MIN_LENGTH = 8;
const STRONG_LENGTH = 12;

export const PASSWORD_RULES = [
  {
    label: `Minimaal ${MIN_LENGTH} tekens`,
    test: (p) => p.length >= MIN_LENGTH,
  },
  { label: "Kleine letter", test: (p) => /[a-z]/.test(p) },
  { label: "Hoofdletter", test: (p) => /[A-Z]/.test(p) },
  { label: "Cijfer", test: (p) => /\d/.test(p) },
  { label: "Speciaal teken, zoals !", test: (p) => /[^\p{L}\d\s]/u.test(p) },
];

export const isValidPassword = (password) =>
  PASSWORD_RULES.every(({ test }) => test(password));

// 0 = nog leeg, 1 = zwak, 2 = matig, 3 = goed (voldoet aan alle eisen), 4 = sterk
export const getPasswordStrength = (password) => {
  if (!password) return 0;
  if (isValidPassword(password)) {
    return password.length >= STRONG_LENGTH ? 4 : 3;
  }
  const passed = PASSWORD_RULES.filter(({ test }) => test(password)).length;
  return passed >= 3 ? 2 : 1;
};
