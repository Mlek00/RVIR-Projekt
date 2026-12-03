const light = {
  background: "#F4F7F9",    // page background
  surface: "#FFFFFF",       // cards, fields & navigation
  text: "#0B2A3C",          // primary text
  textMuted: "#637D8B",     // secondary text & icons
  primary: "#0E8A9A",       // links & active icons, primary buttons
  onPrimary: "#FFFFFF",     // text on primary / destructive buttons
  selected: "#E5F3F4",      // selected & subtle surfaces
  border: "#DFE8ED",        // input & filter borders
  error: "#C64F50",         // destructive text
  errorSurface: "#FBEDEE",  // delete warning surface
  mapWater: "#D6EBEF",
  mapLand: "#EDF0E5",
  mapLandOutline: "#D4D9CA",
};

export type Colors = typeof light;

const dark: Colors = {
  background: "#071B27",
  surface: "#112F41",
  text: "#E6F0F5",
  textMuted: "#A0B6C3",
  primary: "#52C1CD",
  onPrimary: "#071B27",     
  selected: "#193E4D",
  border: "#294654",
  error: "#F28B8D",
  errorSurface: "#432C36",
  mapWater: "#103B4D",
  mapLand: "#253C42",
  mapLandOutline: "#395158",
};

export const colors = { light, dark };
