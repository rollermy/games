// How long a played card takes to fly from the hand to the discard pile
export const DOS_PLAY_FLIGHT_MS = 250

// Fairy colors per suit. The waffle suit ("yellow") is not listed: it uses DosWaffleFairy.
export const DOS_SUIT_FAIRIES: Record<string, { dress: string; shade: string }> = {
  red: { dress: '#f48fb1', shade: '#c2185b' },
  green: { dress: '#43a047', shade: '#1b5e20' },
  blue: { dress: '#1e88e5', shade: '#0d47a1' },
  lavender: { dress: '#ba68c8', shade: '#4a148c' },
  skyblue: { dress: '#4fc3f7', shade: '#01579b' },
  teal: { dress: '#26a69a', shade: '#004d40' },
  indigo: { dress: '#3949ab', shade: '#1a237e' }
}
