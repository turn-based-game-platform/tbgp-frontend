import { useLayoutEffect } from 'react';
import { language } from './choices';
import { Header } from './Header';
import { Landing } from './Landing';

export function App() {
  const currentLanguage = language.use();

  // The page names the language it is written in - with its text, never ahead of it.
  useLayoutEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);

  return (
    <>
      <Header />
      <Landing />
    </>
  );
}
