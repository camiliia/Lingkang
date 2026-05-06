import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = "D:\\Electronic Medical Record";
const OUT_DIR = path.join(ROOT, "docs", "screenshots");
const API_BASE = "http://127.0.0.1:18000/api";
const APP_URL = "http://127.0.0.1:5173/";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

mkdirSync(OUT_DIR, { recursive: true });

async function api(pathname, options = {}) {
  const response = await fetch(`${API_BASE}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `${response.status} ${pathname}`);
  }
  return data;
}

async function ensureDemoAccount() {
  const email = "lingkang_doc_demo@example.com";
  const password = "Lingkang2026!";
  let login;
  try {
    login = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: "文档演示用户", email, password }),
    });
  } catch {
    login = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  const token = login.token || login.accessToken || login.access_token || login.jwt;
  const profiles = await api("/profiles", { token });
  const list = Array.isArray(profiles) ? profiles : profiles?.data || profiles?.results || [];
  const profile =
    list[0] ||
    (await api("/profiles", {
      method: "POST",
      token,
      body: JSON.stringify({
        name: "张晓晨",
        gender: "女",
        birthDate: "1989-05-16",
        phone: "13800000000",
        relation: "本人",
        conditions: "高血压随访、糖代谢观察",
        allergies: "青霉素过敏史",
      }),
    }));

  const profileId = profile.id;
  const resources = ["records", "metrics", "medications", "reminders"];
  const current = Object.fromEntries(
    await Promise.all(resources.map(async (name) => [name, await api(`/${name}?profileId=${encodeURIComponent(profileId)}`, { token })])),
  );

  const normalize = (value) => (Array.isArray(value) ? value : value?.data || value?.results || []);
  if (!normalize(current.records).length) {
    await api("/records", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        title: "门诊复诊 - 血压与睡眠评估",
        diseaseType: "高血压复查",
        recordType: "门诊病历",
        visitDate: "2026-04-28",
        followUpDate: "2026-05-12",
        hospital: "市中心医院",
        department: "心内科",
        doctor: "张医生",
        summary: "血压波动较前减轻，建议继续记录晨起血压并保持规律服药。",
      }),
    });
    await api("/records", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        title: "糖代谢复查",
        diseaseType: "糖代谢观察",
        recordType: "检查报告",
        visitDate: "2026-04-20",
        followUpDate: "2026-05-18",
        hospital: "市第二人民医院",
        department: "内分泌科",
        doctor: "李医生",
        summary: "空腹血糖接近控制目标，建议调整晚餐结构并继续复查。",
      }),
    });
  }

  if (!normalize(current.medications).length) {
    await api("/medications", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        name: "缬沙坦片",
        dose: "80mg",
        frequency: "每日一次",
        startDate: "2026-04-28",
        reason: "血压控制",
        note: "早晨服用，监测血压变化。",
      }),
    });
    await api("/medications", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        name: "阿托伐他汀钙片",
        dose: "20mg",
        frequency: "每晚一次",
        startDate: "2026-04-20",
        reason: "血脂管理",
        note: "晚餐后服用，关注肝功能与饮食搭配。",
      }),
    });
  }

  if (!normalize(current.metrics).length) {
    const metrics = [
      ["血压", "132/84", "", "2026-04-28", "晨起稳定，波动较前减少。"],
      ["空腹血糖", "6.1", "mmol/L", "2026-04-29", "早餐前测量，保持记录。"],
      ["心率", "76", "次/分", "2026-04-30", "静息状态下平稳。"],
      ["血氧饱和度", "98", "%", "2026-05-03", "指尖测量，读数稳定。"],
      ["呼吸频率", "18", "次/分", "2026-05-03", "安静状态下测量。"],
    ];
    for (const [metricType, primary, unit, date, note] of metrics) {
      await api("/metrics", {
        method: "POST",
        token,
        body: JSON.stringify({ profileId, metricType, primary, unit, date, note }),
      });
    }
  }

  if (!normalize(current.reminders).length) {
    await api("/reminders", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        title: "复查血压",
        type: "复查",
        dueDate: "2026-05-12",
        note: "带上最近 7 天血压记录。",
        completed: false,
      }),
    });
    await api("/reminders", {
      method: "POST",
      token,
      body: JSON.stringify({
        profileId,
        title: "门诊随访",
        type: "随访",
        dueDate: "2026-05-18",
        note: "上午 9 点就诊，记得带检查单。",
        completed: false,
      }),
    });
  }

  return token;
}

class CdpPipe {
  constructor(browser) {
    this.browser = browser;
    this.input = browser.stdio[3];
    this.output = browser.stdio[4];
    this.nextId = 1;
    this.pending = new Map();
    this.buffer = Buffer.alloc(0);
    this.output.on("data", (chunk) => this.onData(chunk));
  }

  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    let index;
    while ((index = this.buffer.indexOf(0)) !== -1) {
      const raw = this.buffer.slice(0, index).toString("utf8");
      this.buffer = this.buffer.slice(index + 1);
      if (!raw.trim()) continue;
      const message = JSON.parse(raw);
      if (!message.id) continue;
      const pending = this.pending.get(message.id);
      if (!pending) continue;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message || JSON.stringify(message.error)));
      else pending.resolve(message.result);
    }
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    this.input.write(`${JSON.stringify(payload)}\0`);
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }
      }, 15000);
    });
  }

  close() {
    this.browser.kill();
  }
}

async function waitFor(cdp, sessionId, expression, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const result = await cdp.send("Runtime.evaluate", { expression, returnByValue: true }, sessionId);
    if (result?.result?.value) return true;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`waitFor failed: ${expression}`);
}

async function capture(cdp, sessionId, name) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  const result = await cdp.send(
    "Page.captureScreenshot",
    { format: "png", fromSurface: true, captureBeyondViewport: false },
    sessionId,
  );
  const file = path.join(OUT_DIR, `${name}.png`);
  writeFileSync(file, Buffer.from(result.data, "base64"));
  return file;
}

async function clickByText(cdp, sessionId, selector, text) {
  const expr = `
    (() => {
      const nodes = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
      const node = nodes.find((item) => item.textContent.includes(${JSON.stringify(text)}));
      if (!node) return false;
      node.click();
      return true;
    })()
  `;
  await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
}

async function main() {
  await api("/health");
  const token = await ensureDemoAccount();
  const userDataDir = path.join(tmpdir(), `lingkang-doc-chrome-${Date.now()}`);

  const browser = spawn(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--disable-extensions",
    "--remote-debugging-pipe",
    `--user-data-dir=${userDataDir}`,
    "--window-size=430,1100",
    "about:blank",
  ], {
    stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"],
  });

  browser.stderr.on("data", () => {});
  const cdp = new CdpPipe(browser);

  try {
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 430,
      height: 1100,
      deviceScaleFactor: 1,
      mobile: true,
      screenWidth: 430,
      screenHeight: 1100,
    }, sessionId);
    await cdp.send("Emulation.setUserAgentOverride", {
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    }, sessionId);

    await cdp.send("Page.navigate", { url: APP_URL }, sessionId);
    await waitFor(cdp, sessionId, "Boolean(document.querySelector('.login-layout'))");
    await capture(cdp, sessionId, "01-login");

    await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem('lingkang_token', ${JSON.stringify(token)});`,
    }, sessionId);
    await cdp.send("Page.navigate", { url: APP_URL }, sessionId);
    await waitFor(cdp, sessionId, "Boolean(document.querySelector('.bottom-nav'))");
    await capture(cdp, sessionId, "02-home");

    await clickByText(cdp, sessionId, ".bottom-nav button", "趋势");
    await waitFor(cdp, sessionId, "document.body.textContent.includes('健康趋势图')");
    await capture(cdp, sessionId, "03-trend");

    await cdp.send("Runtime.evaluate", {
      expression: `
        (() => {
          const btn = Array.from(document.querySelectorAll('.bottom-nav button')).find((item) => item.textContent.includes('首页'));
          btn && btn.click();
          return true;
        })()
      `,
      returnByValue: true,
    }, sessionId);
    await waitFor(cdp, sessionId, "Boolean(document.querySelector('.home-search'))");
    await cdp.send("Runtime.evaluate", {
      expression: "document.querySelector('.home-search').click(); true",
      returnByValue: true,
    }, sessionId);
    await waitFor(cdp, sessionId, "document.body.textContent.includes('拍照识别')");
    await capture(cdp, sessionId, "04-scan-ai");

    await clickByText(cdp, sessionId, ".bottom-nav button", "提醒");
    await waitFor(cdp, sessionId, "document.body.textContent.includes('新增提醒')");
    await capture(cdp, sessionId, "05-reminder");

    await clickByText(cdp, sessionId, ".bottom-nav button", "社区");
    await waitFor(cdp, sessionId, "document.body.textContent.includes('医疗社区')");
    await capture(cdp, sessionId, "06-community");
    await cdp.send("Runtime.evaluate", {
      expression: "document.querySelector('.post-card')?.click(); true",
      returnByValue: true,
    }, sessionId);
    await waitFor(cdp, sessionId, "Boolean(document.querySelector('.post-detail'))");
    await capture(cdp, sessionId, "07-community-detail");
  } finally {
    cdp.close();
    setTimeout(() => {
      try {
        rmSync(userDataDir, { recursive: true, force: true });
      } catch {}
    }, 1000);
  }

  console.log(OUT_DIR);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
