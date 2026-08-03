import { useLang } from "./LanguageProvider";
import { LANGUAGES } from "../../lib/uza-i18n";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <select value={lang} onChange={(e) => setLang(e.target.value)} style={{ width: "auto" }}>
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
