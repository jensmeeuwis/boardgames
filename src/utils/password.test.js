import { getPasswordStrength, isValidPassword } from "./password";

test("een wachtwoord moet aan alle eisen voldoen", () => {
  expect(isValidPassword("Geheim1!")).toBe(true);
  [
    "Gehei1!", // te kort
    "GEHEIM1!", // geen kleine letter
    "geheim1!", // geen hoofdletter
    "Geheimm!", // geen cijfer
    "Geheim12", // geen speciaal teken
    "Geheim 12", // een spatie telt niet als speciaal teken
  ].forEach((password) => expect(isValidPassword(password)).toBe(false));
});

test("geeft de sterkte van een wachtwoord", () => {
  expect(getPasswordStrength("")).toBe(0);
  expect(getPasswordStrength("geheim")).toBe(1);
  expect(getPasswordStrength("Geheim1")).toBe(2);
  expect(getPasswordStrength("Geheim1!")).toBe(3);
  expect(getPasswordStrength("Geheim1!Geheim")).toBe(4);
});
