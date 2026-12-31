// Telt de stemmen van een groep: [{ boardgame, voters }], meeste stemmen eerst.
// Stemmen van wie de groep verliet of op verdwenen spellen tellen niet mee.
export const getRanking = (group, boardgames, userId) =>
  boardgames
    .map((boardgame) => ({
      boardgame,
      voters: group.members
        .filter((id) => group.votes?.[id]?.includes(boardgame.id))
        .map((id) => (id === userId ? "Jij" : (group.names[id] ?? "Onbekend"))),
    }))
    .filter(({ voters }) => voters.length > 0)
    .sort(
      (a, b) =>
        b.voters.length - a.voters.length ||
        a.boardgame.name.localeCompare(b.boardgame.name, "nl")
    );
