// react-native-web renders `dataSet` as data-* attributes (used for the print styles in global.css). Ignored on native.
import 'react-native';

declare module 'react-native' {
  interface ViewProps {
    dataSet?: Record<string, string>;
  }
}
