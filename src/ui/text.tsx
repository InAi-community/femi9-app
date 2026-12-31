import { Children, createContext, type ReactNode, useContext } from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { color, type } from '@/styles/tokens';

export type Weight = 300 | 400 | 500 | 600 | 700;
type Script = 'Latin' | 'Tamil' | 'Hindi';

/** One family, Anek, in three scripts. The files are loaded in src/app/_layout.tsx. */
export const font = (w: Weight, script: Script = 'Latin') => `Anek${script}-${w}`;
export function scriptOf(node: ReactNode): Script {
  const text = Children.toArray(node).filter((x) => typeof x === 'string').join('');
  return /[\u0B80-\u0BFF]/.test(text) ? 'Tamil' : /[\u0900-\u097F]/.test(text) ? 'Hindi' : 'Latin';
}

const Inside = createContext(false);

export interface TProps extends TextProps {
  /** A size from the style guide. Default: body, 16 / 22.4. */
  v?: keyof typeof type;
  /** Weight. Never set fontWeight or fontFamily yourself: phones pick the wrong file. */
  w?: Weight;
  c?: keyof typeof color;
  center?: boolean;
  children?: ReactNode;
}
/**
 * All text in the app goes through T. A T inside a T keeps the outer size and colour, so
 * `<T>Hello <T w={700}>Priya</T></T>` works like bold text in a sentence.
 */
export function T({ v, w, c, center, style, children, ...rest }: TProps) {
  const nested = useContext(Inside);
  const script = scriptOf(children);
  const own: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {};
  if (v || !nested) {
    const [size, line, weight, spacing] = v ? type[v] : ([16, 22.4, 500, 0] as const);
    Object.assign(own, { fontSize: size, lineHeight: line + (script === 'Latin' ? 0 : 4), letterSpacing: spacing * size, fontFamily: font(w ?? weight, script) });
  }
  if (w || script !== 'Latin') own.fontFamily = font(w ?? 500, script);
  if (c || !nested) own.color = color[c ?? 'ink'];
  if (center) own.textAlign = 'center';
  return (
    <Inside.Provider value>
      <Text maxFontSizeMultiplier={1.4} {...rest} style={[!nested && base, own, style]}>{children}</Text>
    </Inside.Provider>
  );
}
const base = Platform.select<TextStyle>({ android: { includeFontPadding: false }, default: {} });

/** Breaks lines evenly, for big headings. Android does this itself; iPhone and web break normally. */
export const balanced = { textBreakStrategy: 'balanced' } as const;
