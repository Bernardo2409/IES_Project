import { useState } from "react";
import GlossarySection from "../components/help/GlossarySection";
import SupportMenu from "../components/help/SupportMenu";
import FaqSection from "../components/help/FaqSection";
import ResourcesSection from "../components/help/ResourcesSection";
import ContactSection from "../components/help/ContactSection";
import HelpHeader from "../components/help/HelpHeader";
import { supportOptions } from "../components/help/supportOptions";

export default function Help() {
  const [activeSupportOption, setActiveSupportOption] = useState("faq");

  return (
    <div className="p-8">
      <HelpHeader />

      <SupportMenu
        options={supportOptions}
        activeOption={activeSupportOption}
        onSelect={setActiveSupportOption}
      />

      {activeSupportOption === "faq" && <FaqSection />}

      {activeSupportOption === "glossary" && <GlossarySection />}

      {activeSupportOption === "resources" && <ResourcesSection />}

      {activeSupportOption === "contact" && (
        <ContactSection onSwitchTab={setActiveSupportOption} />
      )}
    </div>
  );
}
