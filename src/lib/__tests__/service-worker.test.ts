import { registerServiceWorker, SW_FAILURE_LABEL } from "../service-worker";

const fetchFailure = () => new TypeError("Failed to register a ServiceWorker: An unknown error occurred when fetching the script.");

function setOnline(value: boolean) {
  Object.defineProperty(navigator, "onLine", { value, configurable: true });
}

describe("registerServiceWorker", () => {
  afterEach(() => setOnline(true));

  it("registers once and reports nothing when it works", async () => {
    const register = jest.fn().mockResolvedValue({});
    const report = jest.fn();
    await registerServiceWorker({ register }, report, 0);
    expect(register).toHaveBeenCalledTimes(1);
    expect(report).not.toHaveBeenCalled();
  });

  it("retries a failed download and reports nothing when the retry works", async () => {
    const register = jest.fn().mockRejectedValueOnce(fetchFailure()).mockResolvedValue({});
    const report = jest.fn();
    await registerServiceWorker({ register }, report, 0);
    expect(register).toHaveBeenCalledTimes(2);
    expect(report).not.toHaveBeenCalled();
  });

  it("reports a second failure under its own label and never rejects", async () => {
    const register = jest.fn().mockRejectedValue(fetchFailure());
    const report = jest.fn();
    await expect(registerServiceWorker({ register }, report, 0)).resolves.toBeUndefined();
    expect(register).toHaveBeenCalledTimes(2);
    expect(report).toHaveBeenCalledWith(SW_FAILURE_LABEL);
  });

  it("waits for the device to come back online before retrying", async () => {
    setOnline(false);
    const register = jest.fn().mockRejectedValueOnce(fetchFailure()).mockResolvedValue({});
    const done = registerServiceWorker({ register }, jest.fn(), 0);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(register).toHaveBeenCalledTimes(1);
    setOnline(true);
    window.dispatchEvent(new Event("online"));
    await done;
    expect(register).toHaveBeenCalledTimes(2);
  });
});
