import type { SxProps, Theme } from '@mui/material';
import { coastal, coastalBorder, coastalFocus } from './coastalStone';

/** Shared reading primitives; each surface sets its own conversational density. */
const coastalMarkdownContent = {
  fontFamily: coastal.fonts.ui,
  color: coastal.colors.text,
  fontSize: { xs: '1rem', md: '1.08rem' },
  lineHeight: 1.7,
  overflowWrap: 'anywhere',
  '& h1, & h2, & h3, & h4, & h5, & h6': {
    fontFamily: coastal.fonts.heading,
    color: coastal.colors.text,
    fontWeight: 700,
    lineHeight: 1.25,
    mt: 3,
    mb: 1.5,
  },
  '& h1': { mt: 0, mb: 2.5, fontSize: { xs: '2rem', md: '2.45rem' }, lineHeight: 1.1, letterSpacing: '-0.035em' },
  '& h2': { fontSize: '1.5rem', color: coastal.colors.success },
  '& h3': { fontSize: '1.25rem' },
  '& h4': { fontSize: '1.15rem' },
  '& h5': { fontSize: '1.05rem' },
  '& h6': { fontSize: '1rem' },
  '& p': { my: 1.5 },
  '& li': { color: 'inherit' },
  '& li::marker': { color: coastal.colors.success },
  '& strong': { color: coastal.colors.success },
  '& em': { fontStyle: 'italic' },
  '& a': {
    color: coastal.colors.success,
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
    '&:hover': { color: coastal.colors.text },
    '&:focus-visible': coastalFocus,
  },
  '& hr': { border: 0, borderTop: coastalBorder, my: 3 },
  '& table': { display: 'block', maxWidth: '100%', overflowX: 'auto', borderRadius: coastal.radius.control },
  '& th, & td': { border: coastalBorder, p: '0.55em 0.75em' },
  '& th': { backgroundColor: coastal.colors.tableHeader, color: coastal.colors.text, fontWeight: 700 },
  '& code': { backgroundColor: coastal.colors.navigation, color: coastal.colors.text, borderRadius: coastal.radius.small },
  '& pre': { backgroundColor: coastal.colors.navigation, border: coastalBorder, borderRadius: coastal.radius.control, p: 2, overflowX: 'auto', whiteSpace: 'pre', overflowWrap: 'normal', my: 2 },
  '& pre code': { backgroundColor: 'transparent', p: 0, borderRadius: 0 },
  '& blockquote': { mx: 0, my: 3, px: 2.25, py: 1.25, borderLeft: `3px solid ${coastal.colors.focus}`, borderRadius: `0 ${coastal.radius.small} ${coastal.radius.small} 0`, color: coastal.colors.secondary, backgroundColor: coastal.colors.tableHeader },
} as const;

/** Full reading typography for Grammar. */
export const coastalMarkdownSx: SxProps<Theme> = {
  "& .markdown-content": coastalMarkdownContent,
};

/** Structured Analyzer results reuse the same Markdown semantics at UI body density. */
export const coastalAnalyzerMarkdownSx = {
  "& .markdown-content": {
    ...coastalMarkdownContent,
    ...coastal.type.body,
    lineHeight: 1.6,
  },
};

/** Compact Chat typography without changing the Markdown renderer. */
export const coastalChatMarkdownSx: SxProps<Theme> = {
  "& .markdown-content": {
    ...coastalMarkdownContent,
    fontSize: "1rem",
    lineHeight: 1.55,
    "& h1, & h2, & h3, & h4, & h5, & h6": {
      fontFamily: coastal.fonts.ui,
      color: coastal.colors.text,
      fontWeight: 700,
      lineHeight: 1.3,
      mt: 1.5,
      mb: 0.75,
    },
    "& h1": { fontSize: "1.35rem" },
    "& h2": { fontSize: "1.2rem" },
    "& h3": { fontSize: "1.1rem" },
    "& h4, & h5, & h6": { fontSize: "1rem" },
    // First element without Emotion's SSR-unsafe positional pseudo classes.
    "& > :not(* + *)": { mt: 0 },
    "& > :last-child": { mb: 0 },
    "& p": { my: 0.75 },
    "& p:first-of-type": { mt: 0 },
    "& p:last-child": { mb: 0 },
    "& ol, & ul": { my: 0.75, pl: "1.5em" },
    "& li > ol, & li > ul": { my: 0, pl: "1.5em" },
    "& li + li": { mt: 0.25 },
    "& strong": { color: coastal.colors.text, fontWeight: 700 },
    "& hr": { border: 0, borderTop: coastalBorder, my: 1.5 },
    "& table": { ...coastalMarkdownContent["& table"], my: 1.25 },
    "& pre": { ...coastalMarkdownContent["& pre"], p: 1.5, my: 1.25 },
    "& blockquote": { ...coastalMarkdownContent["& blockquote"], my: 1.25, px: 1.5, py: 0.75 },
  },
  "& > .markdown-content + .markdown-content": { mt: 0.75 },
  "& [data-testid=teaching-callout]": {
    backgroundColor: coastal.colors.tableHeader,
    border: coastalBorder,
  },
};
