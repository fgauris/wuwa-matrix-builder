// Endstate Matrix bosses in fight order. `round2` is an extra effect from round 2 onwards, or null.
export const ENEMIES = {
  version: "4.0",
  list: [
    {
      name: "Impermanence Heron",
      element: "Havoc",
      tip:
        "Takes 30% more DMG for 30s when inflicted with Tune Concord - Shifting, and 10% more for 5s from Resonators who were just healed. Anna plays Tune Concord.",
      round2: null,
    },
    {
      name: "Hyvatia",
      element: "Spectro",
      tip:
        "Takes 100% more Tune Rupture DMG. While under Tune Rupture - Shifting, each Tune Break makes it take 15% more DMG for 15s.",
      round2: null,
    },
    {
      name: "Feilian Beringal",
      element: "Aero",
      tip:
        "Takes 20% less DMG, but every Tune Break adds 12.5% DMG taken for the rest of the fight (max 4 stacks). Break early and often.",
      round2: null,
    },
    {
      name: "Suhsin the Inevitable",
      element: "Electro",
      tip:
        "Each Unison Response makes it take 15% more DMG (max 2 stacks). At 2 stacks it has 0 RES to everything, Electro included.",
      round2: null,
    },
    {
      name: "Matrix Mimic",
      element: null,
      tip: "Singularity Expansion only. Equal RES to all attributes; damage dealt gives 1.1x points.",
      round2: null,
    },
  ],
};
