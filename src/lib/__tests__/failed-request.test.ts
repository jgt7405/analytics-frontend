/**
 * @jest-environment node
 */
import { failureLabel, noAnswerReason } from "../failed-request";
import { BasketballApiError } from "@/types/errors";

describe("failed request labels", () => {
  it("uses the status when there is one", () => {
    expect(failureLabel(Object.assign(new Error("x"), { status: 429 }))).toBe(" (429)");
  });

  it("names a request the browser got no answer to, in each browser's words", () => {
    for (const message of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource."]) {
      expect(failureLabel(new TypeError(message))).toBe(" (connection)");
    }
    expect(failureLabel(Object.assign(new Error("Couldn't reach"), { network: true }))).toBe(" (connection)");
  });

  it("looks inside an API client error", () => {
    const wrapped = new BasketballApiError(
      { type: "network", message: "x", userMessage: "x", retryable: true },
      new TypeError("Load failed"),
    );
    expect(noAnswerReason(wrapped)).toBe("connection");
    expect(failureLabel(new Error("Request timeout for /standings"))).toBe(" (timeout)");
  });

  it("adds nothing for an error it can't place (likely a bug)", () => {
    expect(failureLabel(new TypeError("Cannot read properties of undefined"))).toBe("");
    expect(failureLabel(null)).toBe("");
  });
});
