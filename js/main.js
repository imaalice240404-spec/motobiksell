import { getPageInfo, listenOnce } from "./utils.js";
import { initNavigation } from "./navigation.js";
import {
  initCounterAnimations,
  initHeroAnimations,
  initKnowledgeNavigation,
  initReadingProgress,
  initScrollAnimations,
} from "./animations.js";
import { initComparison } from "./comparison.js";
import { initConfigurator } from "./configurator.js";
import { initCalculator } from "./calculator.js";
import { initMotorcycleDetail } from "./motorcycle-detail.js";
import { initMotorcycleList } from "./motorcycle-list.js";
import { initGarage } from "./garage.js";
import { initGarageDetail } from "./garage-detail.js";
import { initTestRide } from "./test-ride.js";
import { initContactForm } from "./contact-form.js";

let appInitialized = false;

export function initApp() {
  if (appInitialized) return;
  appInitialized = true;

  const { name } = getPageInfo();
  document.documentElement.dataset.page = name;
  document.documentElement.classList.add("js-enabled");

  initNavigation();
  initMotorcycleList();
  initMotorcycleDetail();
  initComparison();
  initConfigurator();
  initCalculator();
  initGarage();
  initGarageDetail();
  initTestRide();
  initContactForm();
  initReadingProgress();
  initHeroAnimations();
  initScrollAnimations();
  initCounterAnimations();
  initKnowledgeNavigation();
}

if (document.readyState === "loading") {
  listenOnce(document, "DOMContentLoaded", "app-init", initApp, { once: true });
} else {
  initApp();
}