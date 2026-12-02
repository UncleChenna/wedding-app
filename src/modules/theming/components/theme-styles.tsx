import { activeThemesToCssText } from "../lib/css-vars";
import type { ActiveThemes } from "../lib/schema";

/** Both themes as one stylesheet keyed on the device scheme. Place in <head>. Generated from validated JSON; rejects "<". */
export function ThemeStyles({ themes }: { themes: ActiveThemes }) {
  return (
    <style
      data-theme-styles=""
      dangerouslySetInnerHTML={{ __html: activeThemesToCssText(themes) }}
    />
  );
}
