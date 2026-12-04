/**
 * @jest-environment jsdom
 */
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useLocalStorage } from "../useLocalStorage";

function Probe() {
  const [conference] = useLocalStorage("prefs-test", "Big 12");
  return <span>{conference}</span>;
}

describe("useLocalStorage", () => {
  afterEach(() => window.localStorage.clear());

  // A returning visitor with a saved value used to hydrate with it, not the
  // server's default: React error #418 on the seed and standings pages.
  it("hydrates with the server's value, then switches to the saved one", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Probe />);
    document.body.appendChild(container);
    window.localStorage.setItem("prefs-test", JSON.stringify("SEC"));

    const errors: unknown[] = [];
    await act(async () => {
      hydrateRoot(container, <Probe />, { onRecoverableError: (error) => errors.push(error) });
    });

    expect(errors).toEqual([]);
    expect(container.textContent).toBe("SEC");
  });
});
