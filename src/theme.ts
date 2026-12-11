export const colors = {
  primary: '#0b6e4f',
  primaryDark: '#084c37',
  bg: '#f5f7f6',
  card: '#ffffff',
  text: '#16201c',
  muted: '#6b7a73',
  border: '#dfe6e2',
  danger: '#c0392b',
  chip: '#e6f2ed',
} as const;

export const formatFee = (n: number): string => `LKR ${Number(n).toLocaleString('en-US')}`;
