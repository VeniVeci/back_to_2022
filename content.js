const STORAGE_KEY = "backTo2022Settings";
const DEFAULT_SETTINGS = {
  enabled: true,
  sites: {
    google: true,
    github: true,
    notion: true,
    microsoft365: true
  }
};

const SITE_CONFIGS = [
  {
    key: "google",
    label: "Google Search",
    hostPattern: /(^|\.)google\./i,
    staticSelectors: [
      '[data-testid*="ai-overview" i]',
      'a[href*="udm=50" i]',
      'a[href*="gs_lp" i][aria-label*="AI" i]',
      'div[role="link"][aria-label*="AI" i]',
      '[aria-label*="AI Overview" i]',
      '[aria-label*="AI Mode" i]',
      '[aria-label*="AI \u6982\u89c8" i]',
      '[aria-label*="AI \u6a21\u5f0f" i]'
    ],
    dynamicSelectors: [
      "button",
      "a",
      "span",
      "div",
      "[aria-label]",
      "[role='button']",
      "[role='link']",
      "div[role='heading']"
    ],
    keywords: [
      "ai overview",
      "ai mode",
      "ai\u6a21\u5f0f",
      "ask ai",
      "ai \u6982\u89c8",
      "ai \u6a21\u5f0f",
      "\u7528 ai \u63d0\u95ee",
      "google ai"
    ]
  },
  {
    key: "github",
    label: "GitHub",
    hostPattern: /(^|\.)github\.com$/i,
    staticSelectors: [
      '[data-testid*="copilot" i]',
      '[id*="copilot" i]',
      '[class*="copilot" i]',
      '[href*="copilot" i]',
      '[aria-label*="Copilot" i]'
    ],
    dynamicSelectors: [
      "button",
      "a",
      "summary",
      "[aria-label]",
      "[data-testid*='copilot' i]",
      "[href*='copilot' i]",
      "[id*='copilot' i]",
      "[class*='copilot' i]"
    ],
    keywords: [
      "copilot",
      "ask copilot",
      "summarize this",
      "generate commit message"
    ]
  },
  {
    key: "notion",
    label: "Notion",
    hostPattern: /(^|\.)notion\.so$/i,
    staticSelectors: [
      '[data-testid*="notion-ai" i]',
      '[data-testid*="ask-ai" i]',
      '[class*="notion-ai" i]',
      '[aria-label*="Notion AI" i]',
      '[aria-label*="Ask AI" i]',
      '[aria-label*="\u8be2\u95ee AI" i]'
    ],
    dynamicSelectors: [
      "button",
      "[role='button']",
      "[aria-label]",
      "[data-testid*='notion-ai' i]",
      "[data-testid*='ask-ai' i]",
      "[class*='notion-ai' i]"
    ],
    keywords: [
      "notion ai",
      "ask ai",
      "\u8be2\u95ee ai",
      "\u7528 ai \u7ee7\u7eed\u5199\u4f5c"
    ]
  },
  {
    key: "microsoft365",
    label: "Microsoft 365",
    hostPattern: /(^|\.)office\.com$|(^|\.)microsoft365\.com$/i,
    staticSelectors: [
      '[data-testid*="copilot" i]',
      '[id*="copilot" i]',
      '[class*="copilot" i]',
      '[aria-label*="Copilot" i]'
    ],
    dynamicSelectors: [
      "button",
      "a",
      "[aria-label]",
      "[role='button']",
      "[data-testid*='copilot' i]",
      "[id*='copilot' i]",
      "[class*='copilot' i]"
    ],
    keywords: [
      "copilot",
      "draft with copilot",
      "ask copilot",
      "\u4f7f\u7528 copilot",
      "\u8ba9 copilot"
    ]
  }
];

let activeSite = null;
let currentSettings = DEFAULT_SETTINGS;
let observer = null;
let styleTag = null;

init().catch((error) => {
  console.error("[Back to 2022] Failed to initialize:", error);
});

async function init() {
  activeSite = detectSite(window.location);
  if (!activeSite) {
    return;
  }

  currentSettings = await loadSettings();
  applyCurrentState();
  startObserver();

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync" || !changes[STORAGE_KEY]) {
      return;
    }

    currentSettings = mergeSettings(changes[STORAGE_KEY].newValue);
    applyCurrentState();
  });
}

function detectSite(locationLike) {
  return SITE_CONFIGS.find((site) => site.hostPattern.test(locationLike.hostname)) || null;
}

function loadSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      if (chrome.runtime.lastError) {
        resolve(DEFAULT_SETTINGS);
        return;
      }

      resolve(mergeSettings(result[STORAGE_KEY]));
    });
  });
}

function mergeSettings(raw) {
  const sites = {
    ...DEFAULT_SETTINGS.sites,
    ...(raw?.sites || {})
  };

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    sites
  };
}

function applyCurrentState() {
  resetPage();

  if (!activeSite || !isEnabledForSite(activeSite.key, currentSettings)) {
    return;
  }

  injectStyles(activeSite.staticSelectors);
  hideKeywordMatches(document.body, activeSite);
}

function isEnabledForSite(siteKey, settings) {
  return settings.enabled && settings.sites[siteKey] !== false;
}

function injectStyles(selectors) {
  if (!selectors.length) {
    return;
  }

  styleTag = document.createElement("style");
  styleTag.id = "back-to-2022-style";
  styleTag.textContent = `
    .bt22-hidden {
      display: none !important;
    }

    ${selectors.join(",\n")} {
      display: none !important;
    }
  `;

  document.documentElement.appendChild(styleTag);
}

function resetPage() {
  if (styleTag?.isConnected) {
    styleTag.remove();
  }

  styleTag = null;

  document.querySelectorAll(".bt22-hidden").forEach((element) => {
    element.classList.remove("bt22-hidden");
    delete element.dataset.bt22Hidden;
  });
}

function startObserver() {
  if (observer) {
    observer.disconnect();
  }

  observer = new MutationObserver((mutations) => {
    if (!activeSite || !isEnabledForSite(activeSite.key, currentSettings)) {
      return;
    }

    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) {
          return;
        }

        hideKeywordMatches(node, activeSite);
      });
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}

function hideKeywordMatches(root, site) {
  if (!root) {
    return;
  }

  if (root instanceof Element) {
    inspectElement(root, site);
  }

  const selector = site.dynamicSelectors.join(", ");

  root.querySelectorAll?.(selector).forEach((element) => {
    inspectElement(element, site);
  });
}

function inspectElement(element, site) {
  if (!(element instanceof HTMLElement)) {
    return;
  }

  if (element.dataset.bt22Hidden === "true") {
    return;
  }

  if (!isMeaningfulTarget(element)) {
    return;
  }

  const normalized = normalizeText([
    element.innerText,
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.getAttribute("data-testid"),
    element.id,
    element.className
  ].join(" "));

  if (!normalized) {
    return;
  }

  const matched = site.keywords.some((keyword) => normalized.includes(normalizeText(keyword)));
  if (!matched) {
    return;
  }

  if (site.key === "google" && !looksLikeGoogleAiControl(element, normalized)) {
    return;
  }

  const target = site.key === "google"
    ? findGoogleHideTarget(element)
    : findHideTarget(element);
  if (!target) {
    return;
  }

  target.classList.add("bt22-hidden");
  target.dataset.bt22Hidden = "true";
}

function isMeaningfulTarget(element) {
  if (element.childElementCount > 40) {
    return false;
  }

  const tag = element.tagName.toLowerCase();
  if (["html", "body", "main"].includes(tag)) {
    return false;
  }

  return true;
}

function findHideTarget(element) {
  let current = element;
  let depth = 0;

  while (current && depth < 4) {
    if (!(current instanceof HTMLElement)) {
      break;
    }

    if (isSafeContainer(current)) {
      return current;
    }

    current = current.parentElement;
    depth += 1;
  }

  return element;
}

function isSafeContainer(element) {
  const rect = element.getBoundingClientRect();
  const textLength = normalizeText(element.innerText).length;

  if (rect.width > window.innerWidth * 0.92 && rect.height > window.innerHeight * 0.6) {
    return false;
  }

  if (textLength > 900) {
    return false;
  }

  return true;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikeGoogleAiControl(element, normalized) {
  const hasAiModeText = normalized.includes("ai mode") || normalized.includes("ai 模式");
  const smallControl = element.childElementCount <= 8 && normalizeText(element.innerText).length <= 40;
  const nearSearchBox = Boolean(
    element.closest("form") ||
    element.closest('[role="search"]') ||
    element.closest("[jscontroller]")
  );

  if (hasAiModeText && smallControl) {
    return true;
  }

  if (normalized.includes("ai overview")) {
    return true;
  }

  if (normalized.includes("ask ai")) {
    return true;
  }

  return hasAiModeText && nearSearchBox;
}

function findGoogleHideTarget(element) {
  let current = element;
  let depth = 0;

  while (current && depth < 3) {
    if (!(current instanceof HTMLElement)) {
      break;
    }

    const text = normalizeText(current.innerText);
    const rect = current.getBoundingClientRect();
    const tag = current.tagName.toLowerCase();
    const isCompact = rect.width <= 220 && rect.height <= 80;
    const isInteractive = [
      "a",
      "button"
    ].includes(tag) || current.getAttribute("role") === "button" || current.getAttribute("role") === "link";

    if (isCompact && isInteractive && (text.includes("ai mode") || text.includes("ai 模式"))) {
      return current;
    }

    if (isCompact && text === "ai mode") {
      return current;
    }

    if (isCompact && text === "ai 模式") {
      return current;
    }

    current = current.parentElement;
    depth += 1;
  }

  return null;
}
