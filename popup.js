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

const SITE_META = [
  {
    key: "google",
    label: "Google Search",
    description: "隐藏 AI Overview、AI Mode 等入口。",
    hostPattern: /(^|\.)google\./i
  },
  {
    key: "github",
    label: "GitHub",
    description: "隐藏 Copilot 相关按钮与入口。",
    hostPattern: /(^|\.)github\.com$/i
  },
  {
    key: "notion",
    label: "Notion",
    description: "隐藏 Notion AI、Ask AI 等入口。",
    hostPattern: /(^|\.)notion\.so$/i
  },
  {
    key: "microsoft365",
    label: "Microsoft 365",
    description: "隐藏 Copilot 助手入口。",
    hostPattern: /(^|\.)office\.com$|(^|\.)microsoft365\.com$/i
  }
];

const globalToggle = document.getElementById("global-toggle");
const currentSiteLabel = document.getElementById("current-site-label");
const siteList = document.getElementById("site-list");

bootstrap().catch((error) => {
  console.error("[Back to 2022] Popup failed to initialize:", error);
});

async function bootstrap() {
  const [settings, tab] = await Promise.all([
    loadSettings(),
    getActiveTab()
  ]);

  render(settings, tab);
  bindGlobalToggle(settings);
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

function getActiveTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      resolve(tabs[0] || null);
    });
  });
}

function render(settings, tab) {
  globalToggle.checked = settings.enabled;

  const currentSite = detectSite(tab?.url);
  currentSiteLabel.textContent = currentSite ? currentSite.label : "当前页面暂未支持";

  siteList.replaceChildren(
    ...SITE_META.map((site) => createSiteRow(site, settings))
  );
}

function createSiteRow(site, settings) {
  const wrapper = document.createElement("label");
  wrapper.className = "site-item";

  const textGroup = document.createElement("span");
  textGroup.innerHTML = `
    <strong>${site.label}</strong>
    <small>${site.description}</small>
  `;

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = settings.sites[site.key] !== false;
  input.addEventListener("change", async () => {
    const latest = await loadSettings();
    latest.sites[site.key] = input.checked;
    await saveSettings(latest);
  });

  wrapper.append(textGroup, input);
  return wrapper;
}

function bindGlobalToggle(settings) {
  globalToggle.addEventListener("change", async () => {
    settings.enabled = globalToggle.checked;
    await saveSettings(settings);
  });
}

function saveSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [STORAGE_KEY]: settings }, () => {
      resolve();
    });
  });
}

function detectSite(url) {
  if (!url) {
    return null;
  }

  try {
    const { hostname } = new URL(url);
    return SITE_META.find((site) => site.hostPattern.test(hostname)) || null;
  } catch {
    return null;
  }
}
