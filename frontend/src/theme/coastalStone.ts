import { createTheme } from '@mui/material/styles';

import { coastal } from './coastalTokens';
export { coastal } from './coastalTokens';

export const coastalBorder = `1px solid ${coastal.colors.border}`;
export const coastalControlBorder = `1px solid ${coastal.colors.controlBorder}`;
export const coastalFocus = { outline: `2px solid ${coastal.colors.focus}`, outlineOffset: '2px' };
export const coastalPriorityGradient = (priority: number) =>
  `linear-gradient(90deg, ${coastal.priorities[priority]}, ${coastal.priorities[Math.min(priority + 1, 9)]})`;

export const coastalFieldStyles = {
  '& .MuiInputLabel-root': {
    color: coastal.colors.secondary,
    fontSize: coastal.type.form.fontSize,
    '&.Mui-focused': { color: coastal.colors.focus },
    '&.Mui-error': { color: coastal.colors.error },
  },
  '& .MuiOutlinedInput-root': {
    ...coastal.type.form,
    color: coastal.colors.text,
    backgroundColor: coastal.colors.inputSurface,
    borderRadius: coastal.radius.control,
    '& fieldset': { borderColor: coastal.colors.controlBorder },
    '&:hover fieldset': { borderColor: coastal.colors.secondary },
    '&.Mui-focused fieldset': { borderColor: coastal.colors.focus },
    '&.Mui-error fieldset': { borderColor: coastal.colors.error },
  },
  '& .MuiInputBase-input': { ...coastal.type.form, caretColor: coastal.colors.focus },
  '& .MuiInputBase-input::placeholder': { color: coastal.colors.secondary, opacity: 1 },
};

export const coastalTheme = createTheme({
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1280, xl: 1536 } },
  spacing: coastal.spacing.unit,
  palette: {
    mode: 'light',
    primary: { main: coastal.colors.primary, dark: coastal.colors.primaryPressed, contrastText: coastal.colors.text },
    secondary: { main: coastal.colors.focus },
    background: { default: coastal.colors.background, paper: coastal.colors.surface },
    text: { primary: coastal.colors.text, secondary: coastal.colors.secondary, disabled: coastal.colors.disabled },
    divider: coastal.colors.border,
    success: { main: coastal.colors.success },
    warning: { main: coastal.colors.warning },
    error: { main: coastal.colors.error },
    info: { main: coastal.colors.info },
    action: { hover: coastal.colors.hover, selected: coastal.colors.selected, disabled: coastal.colors.disabled, disabledBackground: coastal.colors.disabledSurface },
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: coastal.fonts.ui,
    h1: { fontFamily: coastal.fonts.heading },
    h2: { fontFamily: coastal.fonts.heading },
    h3: { fontFamily: coastal.fonts.heading },
    h4: { fontFamily: coastal.fonts.heading },
    h5: { fontFamily: coastal.fonts.heading },
    h6: { fontFamily: coastal.fonts.heading },
    body1: { ...coastal.type.body },
    body2: { ...coastal.type.meta },
    button: { ...coastal.type.action, fontFamily: coastal.fonts.ui, textTransform: 'none' },
  },
  components: {
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': coastalFocus } } },
    MuiButton: {
      styleOverrides: {
        root: { color: coastal.colors.text, boxShadow: 'none', '&:hover': { boxShadow: 'none', backgroundColor: coastal.colors.hover }, '&.Mui-disabled': { color: coastal.colors.disabled } },
        containedPrimary: { backgroundColor: coastal.colors.primary, '&:hover': { backgroundColor: coastal.colors.primaryHover }, '&:active': { backgroundColor: coastal.colors.primaryPressed }, '&.Mui-disabled': { backgroundColor: coastal.colors.disabledSurface } },
        outlinedPrimary: { borderColor: coastal.colors.controlBorder, '&:hover': { borderColor: coastal.colors.focus } },
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          ...coastal.type.form, color: coastal.colors.text, backgroundColor: coastal.colors.inputSurface, borderRadius: coastal.radius.control,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: coastal.colors.controlBorder },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: coastal.colors.secondary },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: coastal.colors.focus },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: coastal.colors.error },
        }, input: { '&::placeholder': { color: coastal.colors.secondary, opacity: 1 }, '&:-webkit-autofill': { WebkitTextFillColor: coastal.colors.text, WebkitBoxShadow: `0 0 0 1000px ${coastal.colors.inputSurface} inset` } }
      }
    },
    MuiInputLabel: { styleOverrides: { root: { color: coastal.colors.secondary, fontSize: coastal.type.form.fontSize, '&.Mui-focused': { color: coastal.colors.focus }, '&.Mui-error': { color: coastal.colors.error } } } },
    MuiFormHelperText: { styleOverrides: { root: { ...coastal.type.helper } } },
    MuiCircularProgress: { styleOverrides: { colorPrimary: { color: coastal.colors.success } } },
    MuiCheckbox: { styleOverrides: { root: { color: coastal.colors.controlBorder, '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: coastal.colors.success } } } },
    MuiLink: { styleOverrides: { root: { color: coastal.colors.success, '&:focus-visible': coastalFocus } } },
    MuiAlert: { styleOverrides: { standardSuccess: { color: coastal.colors.success, backgroundColor: coastal.colors.successSurface }, standardError: { color: coastal.colors.error, backgroundColor: coastal.colors.errorSurface }, standardWarning: { color: coastal.colors.warning, backgroundColor: coastal.colors.warningSurface }, standardInfo: { color: coastal.colors.info, backgroundColor: coastal.colors.infoSurface } } },
    MuiIconButton: { styleOverrides: { root: { color: coastal.colors.secondary, '&:hover': { backgroundColor: coastal.colors.hover } } } },
    MuiTooltip: { styleOverrides: { tooltip: { color: coastal.colors.surface, backgroundColor: coastal.colors.text, fontFamily: coastal.fonts.ui } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDrawer: { styleOverrides: { paper: { boxShadow: 'none' } } },
    MuiDialog: { styleOverrides: { paper: { boxShadow: 'none' } } },
    MuiBackdrop: { styleOverrides: { root: { backgroundColor: coastal.colors.backdrop } } },
  },
});
