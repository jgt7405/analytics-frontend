/**
 * @jest-environment jsdom
 */
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useLocalStorage } from "../useLocalStorage";

const KEY = "use-local-storage-test";

function Probe() {
  const [value, , loaded] = useLocalStorage(KEY, "Big 12");
  return <span>{`${value}|${loaded}`}</span>;
}

afterEach(() => window.localStorage.clear());

describe("useLocalStorage", () => {
  // A saved value used to be read in the first render, so a visitor with a
  // saved conference hydrated a different page than the server sent.
  it("hydrates with the initial value without a mismatch, then reads storage", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Probe />);
    expect(container.textContent).toBe("Big 12|false");
    document.body.appendChild(container);
    window.localStorage.setItem(KEY, JSON.stringify("SEC"));

    const errors: unknown[] = [];
    await act(async () => {
      hydrateRoot(container, <Probe />, { onRecoverableError: (error) => errors.push(error) });
    });
    expect(errors).toEqual([]);
    expect(container.textContent).toBe("SEC|true");
  });

  it("keeps the initial value when nothing is stored", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Probe />);
    document.body.appendChild(container);
    await act(async () => {
      hydrateRoot(container, <Probe />);
    });
    expect(container.textContent).toBe("Big 12|true");
  });
});
