import { definePlugin } from "@decky/api";
import { PanelSection, PanelSectionRow, ToggleField } from "@decky/ui";
import { useState } from "react";
import { FaUserPlus } from "react-icons/fa6";
import { installHomeFilter } from "./home";
import { getSteamLanguage, usePluginStrings } from "./i18n";

const NAME = "No Family Library";
const SETTING = "no-family-library.enabled";

export default definePlugin(() => {
  let enabled = true;
  try {
    enabled = localStorage.getItem(SETTING) !== "false";
  } catch {
    // The filter still works for the session if Steam storage is unavailable.
  }

  const uninstall = installHomeFilter(() => enabled);
  const language = getSteamLanguage();

  function Settings() {
    const strings = usePluginStrings(language);
    const [checked, setChecked] = useState(enabled);
    return (
      <PanelSection>
        <PanelSectionRow>
          <ToggleField
            label={strings.hideFamilyLibrary}
            description={strings.hideFamilyLibraryDescription}
            checked={checked}
            onChange={(value) => {
              enabled = value;
              setChecked(value);
              try {
                localStorage.setItem(SETTING, String(value));
              } catch (error) {
                console.warn("[No Family Library] Could not save the setting", error);
              }
            }}
          />
        </PanelSectionRow>
      </PanelSection>
    );
  }

  return {
    name: NAME,
    titleView: <span>{NAME}</span>,
    icon: <FaUserPlus aria-hidden="true" />,
    content: <Settings />,
    onDismount: uninstall,
  };
});
