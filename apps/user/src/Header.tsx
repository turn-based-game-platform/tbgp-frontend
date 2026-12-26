import { languages, messages, type Language } from '@tbgp/i18n';
import { language, theme } from './choices';
import { Mark } from './Mark';

export function Header() {
  const currentLanguage = language.use();
  const currentTheme = theme.use();
  const text = messages(currentLanguage);
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  return (
    <header className="header">
      <span className="header-name">
        <Mark size={24} />
        {text.platform}
      </span>
      <span className="header-controls">
        <select
          data-control="language"
          aria-label={text.language}
          value={currentLanguage}
          onChange={(event) => {
            language.set(event.target.value as Language);
          }}
        >
          {languages.map((option) => (
            <option key={option} value={option} lang={option}>
              {messages(option).languageName}
            </option>
          ))}
        </select>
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
