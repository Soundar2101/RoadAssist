import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      tagline: "Roadside help, tracked live",
      login: "Log in",
      register: "Create account",
      dashboard: "Dashboard",
      sos: "Emergency SOS",
      issues: "What went wrong?",
      requestHelp: "Request help",
      searching: "Searching for mechanics...",
      chat: "Chat",
      ai: "AI assistant",
      mechanic: "Mechanic",
      customer: "Driver",
    },
  },
  es: {
    translation: {
      tagline: "Ayuda en carretera, en vivo",
      login: "Entrar",
      register: "Crear cuenta",
      dashboard: "Panel",
      sos: "Emergencia SOS",
      issues: "¿Qué pasó?",
      requestHelp: "Pedir ayuda",
      searching: "Buscando mecánicos...",
      chat: "Chat",
      ai: "Asistente IA",
      mechanic: "Mecánico",
      customer: "Conductor",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("roadassist-lang") || "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
