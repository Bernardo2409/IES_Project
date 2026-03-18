import { HelpCircle, BookOpen, ExternalLink, Mail } from "lucide-react";
import { SupportOption } from "./SupportMenu";

export const supportOptions: SupportOption[] = [
  {
    id: "faq",
    label: "FAQ",
    description: "Quick answers to common questions",
    icon: HelpCircle,
  },
  {
    id: "glossary",
    label: "Glossary",
    description: "Definitions and healthy metric ranges",
    icon: BookOpen,
  },
  {
    id: "resources",
    label: "Resources",
    description: "Guides and practical recommendations",
    icon: ExternalLink,
  },
  {
    id: "contact",
    label: "Contact Support",
    description: "Talk directly with the support team",
    icon: Mail,
  },
];
