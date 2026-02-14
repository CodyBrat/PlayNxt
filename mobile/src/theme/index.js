export { colors, default as Colors } from './colors';
export { typography, default as Typography } from './typography';
export { spacing, default as Spacing } from './spacing';

// Combined theme object
const theme = {
  colors: require('./colors').colors,
  typography: require('./typography').typography,
  spacing: require('./spacing').spacing,
};

export default theme;
