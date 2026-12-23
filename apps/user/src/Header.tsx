import { messages } from '@tbgp/i18n';
import { language, theme } from './choices';
import { Mark } from './Mark';

export function Header() {
  const currentLanguage = language.use();
  const currentTheme = theme.use();
  const text = messages(currentLanguage);
  const nextLanguage = currentLanguage === 'en' ? 'ru' : 'en';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  return (
    <header className="header">
      <span className="header-name">
        <Mark size={24} />
        {text.platform}
      </span>
      <span className="header-controls">
        <button
          type="button"
          data-control="language"
          lang={nextLanguage}
          onClick={() => {
            language.set(nextLanguage);
          }}
        >
          {text.otherLanguage}
        </button>
        <button
          type="button"
          data-control="theme"
          aria-label={nextTheme === 'light' ? text.toLight : text.toDark}
          onClick={() => {
            theme.set(nextTheme);
          }}
        >
          <span aria-hidden="true">{nextTheme === 'light' ? '☀' : '☾'}</span>
        </button>
      </span>
    </header>
  );
}
