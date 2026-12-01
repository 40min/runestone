import type { SxProps, Theme } from '@mui/material';
import { coastal, coastalBorder, coastalFocus } from './coastalStone';

/** Scoped reading typography: leaves legacy Analyzer and Chat Markdown untouched. */
export const coastalMarkdownSx: SxProps<Theme> = {
  '& .markdown-content': {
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
  },
};
