import { useEffect, useState } from "react";

const english = {
  hideFamilyLibrary: "Hide Family Library games",
  hideFamilyLibraryDescription: "Leave and reopen Home to apply this setting.",
};

const latinAmericanSpanish: typeof english = {
  hideFamilyLibrary: "Ocultar los juegos de tu grupo familiar de Steam",
  hideFamilyLibraryDescription: "Sal de Inicio y vuelve a abrirlo para aplicar este cambio.",
};

function stringsFor(language: string | undefined) {
  const tag = language?.trim().toLowerCase().replace(/_/g, "-");
  return tag === "latam" || tag === "es-419" ? latinAmericanSpanish : english;
}

export async function getSteamLanguage(): Promise<string | undefined> {
  try {
    const steam = globalThis as { SteamClient?: { Settings?: { GetCurrentLanguage?(): Promise<string> } } };
    return (await steam.SteamClient?.Settings?.GetCurrentLanguage?.()) || globalThis.navigator?.language;
  } catch {
    return globalThis.navigator?.language;
  }
}

export function usePluginStrings(language: Promise<string | undefined>) {
  const [strings, setStrings] = useState(english);

  useEffect(() => {
    let mounted = true;
    void language.then((value) => {
      if (mounted) setStrings(stringsFor(value));
    });
    return () => {
      mounted = false;
    };
  }, [language]);

  return strings;
}
