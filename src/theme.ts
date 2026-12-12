export interface Palette {
  primary: string;
  primaryDark: string;
  bg: string;
  card: string;
  input: string;
  text: string;
  muted: string;
  border: string;
  danger: string;
  chip: string;
  header: string;
}

export const lightColors: Palette = {
  primary: '#C62828',
  primaryDark: '#991B1B',
  bg: '#FFF7F7',
  card: '#FFFFFF',
  input: '#FFFFFF',
  text: '#261717',
  muted: '#8A7070',
  border: '#F0DCDC',
  danger: '#DC2626',
  chip: '#FCE8E8',
  header: '#B71C1C',
};

export const darkColors: Palette = {
  primary: '#F87171',
  primaryDark: '#FCA5A5',
  bg: '#190F12',
  card: '#28191D',
  input: '#211519',
  text: '#FFF1F2',
  muted: '#BDA3A8',
  border: '#493037',
  danger: '#FF6B6B',
  chip: '#432329',
  header: '#30171D',
};

export const formatFee = (n: number): string =>
  `LKR ${Number(n).toLocaleString('en-US')}`;
