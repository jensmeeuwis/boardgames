// De rollen staan ook in firestore.rules
export const ROLES = [
  {
    value: "viewer",
    label: "Kijker",
    description: "Kan bestaande spellen aan de eigen verzameling toevoegen.",
  },
  {
    value: "editor",
    label: "Editor",
    description: "Kan ook nieuwe spellen aanmaken.",
  },
  {
    value: "admin",
    label: "Admin",
    description:
      "Kan alles: ook andermans spellen bewerken of verwijderen en rollen aanpassen.",
  },
];

export const getRoleName = (role) =>
  ROLES.find(({ value }) => value === role)?.label ?? role;
