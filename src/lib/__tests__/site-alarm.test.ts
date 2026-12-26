/**
 * @jest-environment node
 */
// Site alarm: emails the owner when visitors keep hitting backend failures.

jest.mock("server-only", () => ({}));
const sendAlertMail = jest.fn();
jest.mock("@/lib/alert-mail", () => ({ sendAlertMail: (...args: unknown[]) => sendAlertMail(...args) }));

import { checkRecoveries, recordFailure, resetSiteAlarmMemory, type Failure } from "../site-alarm";

const MIN = 60_000;
// The in-memory store expires keys by the real clock, so tests run near it,
// starting at the beginning of a 5-minute counting window.
const T0 = Math.floor(Date.now() / (5 * MIN)) * 5 * MIN;

function whatIf(visitor: string, overrides: Partial<Failure> = {}): Failure {
  return { group: "football.whatIf", label: "Football what-if (Calculate)", visitor, detail: "502 after 6.1 s", ...overrides };
}

const subjects = () => sendAlertMail.mock.calls.map((call) => `[${call[0]}] ${call[1]}`);

beforeEach(() => {
  jest.clearAllMocks();
  resetSiteAlarmMemory();
  sendAlertMail.mockResolvedValue({ sent: true });
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  jest.spyOn(console, "info").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe("site alarm", () => {
  it("stays quiet for one visitor's failures", async () => {
    for (let i = 0; i < 5; i++) await recordFailure(whatIf("1.1.1.1"), T0 + i * 1000);
    expect(sendAlertMail).not.toHaveBeenCalled();
  });

  it("emails once when a feature fails 3 times for 2 visitors", async () => {
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("1.1.1.1"), T0 + 1000);
    expect(sendAlertMail).not.toHaveBeenCalled();
    await recordFailure(whatIf("2.2.2.2"), T0 + 2000);
    expect(subjects()).toEqual(["[JThom ALERT] DOWN: Football what-if (Calculate)"]);
    const text = sendAlertMail.mock.calls[0][2] as string;
    expect(text).toContain("3 failures from 2 different visitors");
    expect(text).toContain("502 after 6.1 s");
    expect(text).not.toContain("1.1.1.1"); // addresses are never stored or sent

    // More failures within the hour: no more email.
    await recordFailure(whatIf("3.3.3.3"), T0 + 5 * MIN);
    expect(sendAlertMail).toHaveBeenCalledTimes(1);
  });

  it("counts failures in the previous 5 minutes too", async () => {
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("2.2.2.2"), T0 + 4 * MIN);
    await recordFailure(whatIf("2.2.2.2"), T0 + 6 * MIN);
    expect(sendAlertMail).toHaveBeenCalledTimes(1);
  });

  it("forgets failures older than about 10 minutes", async () => {
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("2.2.2.2"), T0 + 11 * MIN);
    await recordFailure(whatIf("2.2.2.2"), T0 + 16 * MIN);
    expect(sendAlertMail).not.toHaveBeenCalled();
  });

  it("sends one site-wide email when many features fail", async () => {
    const groups = ["football.standings", "basketball.seed", "football.cfp", "football.whatIf", "basketball.standings", "football.schedule"];
    for (const [i, group] of groups.entries()) {
      await recordFailure(whatIf(`10.0.0.${i % 3}`, { group, label: group }), T0 + i * 1000);
    }
    expect(subjects()).toContain("[JThom ALERT] DOWN: Backend failing on many pages");
    // Feature emails from before the site-wide one are fine; none after it.
    const siteAt = subjects().indexOf("[JThom ALERT] DOWN: Backend failing on many pages");
    await recordFailure(whatIf("10.0.0.9", { group: "basketball.twv", label: "twv" }), T0 + 10_000);
    await recordFailure(whatIf("10.0.0.8", { group: "basketball.twv", label: "twv" }), T0 + 11_000);
    await recordFailure(whatIf("10.0.0.7", { group: "basketball.twv", label: "twv" }), T0 + 12_000);
    expect(subjects().slice(siteAt + 1)).toEqual([]);
  });

  it("doesn't count slow answers as the site failing", async () => {
    for (let i = 0; i < 8; i++) {
      await recordFailure(
        whatIf(`10.0.0.${i}`, { group: `slow:football.whatIf`, label: "Football what-if (Calculate) is slow" }),
        T0 + i * 1000,
      );
    }
    expect(subjects()).toEqual(["[JThom ALERT] DOWN: Football what-if (Calculate) is slow"]);
  });

  describe("a busy calculator", () => {
    const busy = (i: number) =>
      whatIf(`10.0.0.${i}`, { group: "busy:basketball.nextGameImpact", label: "Impact (calculator busy)", detail: "503 after 0.0 s" });

    it("stays quiet for a scraper's burst (2026-12-26)", async () => {
      for (let i = 0; i < 30; i++) await recordFailure(busy(i), T0 + i * 250);
      expect(sendAlertMail).not.toHaveBeenCalled();
    });

    it("emails, not as site-wide, once it has lasted 10 minutes", async () => {
      // The in-memory store expires keys by the real clock, so move it.
      const clock = jest.spyOn(Date, "now");
      for (let minute = 0; minute <= 10; minute++) {
        clock.mockReturnValue(T0 + minute * MIN);
        if (minute === 10) expect(sendAlertMail).not.toHaveBeenCalled();
        await recordFailure(busy(minute), T0 + minute * MIN);
      }
      expect(subjects()).toEqual(["[JThom ALERT] DOWN: Impact (calculator busy)"]);
    });

    it("starts over after a quiet spell", async () => {
      const clock = jest.spyOn(Date, "now");
      for (const minute of [0, 1, 2, 10, 11, 12]) {
        clock.mockReturnValue(T0 + minute * MIN);
        for (let i = 0; i < 5; i++) await recordFailure(busy(i), T0 + minute * MIN);
      }
      expect(sendAlertMail).not.toHaveBeenCalled();
    });
  });

  it("reminds every hour while it continues", async () => {
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("2.2.2.2"), T0 + 1000);
    await recordFailure(whatIf("2.2.2.2"), T0 + 2000);
    await recordFailure(whatIf("2.2.2.2"), T0 + 30 * MIN);
    await recordFailure(whatIf("3.3.3.3"), T0 + 30 * MIN + 1000);
    expect(sendAlertMail).toHaveBeenCalledTimes(1);
    // The in-memory store expires keys by the real clock, so move it.
    const now = jest.spyOn(Date, "now").mockReturnValue(T0 + 91 * MIN);
    await recordFailure(whatIf("4.4.4.4"), T0 + 91 * MIN);
    await recordFailure(whatIf("5.5.5.5"), T0 + 91 * MIN + 1000);
    await recordFailure(whatIf("5.5.5.5"), T0 + 91 * MIN + 2000);
    now.mockRestore();
    expect(subjects()).toContain("[JThom ALERT] STILL DOWN: Football what-if (Calculate)");
  });

  it("emails RECOVERED once it has been clean for 10 minutes", async () => {
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("2.2.2.2"), T0 + 1000);
    await recordFailure(whatIf("2.2.2.2"), T0 + 2000);

    expect(await checkRecoveries(T0 + 5 * MIN)).toEqual(["Football what-if (Calculate)"]);
    expect(sendAlertMail).toHaveBeenCalledTimes(1);

    expect(await checkRecoveries(T0 + 2000 + 10 * MIN)).toEqual([]);
    expect(subjects()).toEqual([
      "[JThom ALERT] DOWN: Football what-if (Calculate)",
      "[JThom OK] RECOVERED: Football what-if (Calculate)",
    ]);
    // Only once.
    await checkRecoveries(T0 + 20 * MIN);
    expect(sendAlertMail).toHaveBeenCalledTimes(2);
  });

  it("never throws when email fails", async () => {
    sendAlertMail.mockRejectedValue(new Error("smtp down"));
    await recordFailure(whatIf("1.1.1.1"), T0);
    await recordFailure(whatIf("2.2.2.2"), T0 + 1000);
    await expect(recordFailure(whatIf("2.2.2.2"), T0 + 2000)).resolves.toBeUndefined();
  });
});
