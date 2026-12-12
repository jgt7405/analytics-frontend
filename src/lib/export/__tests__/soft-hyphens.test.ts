import { resolveSoftHyphens } from "../layout";
import { formatTeamName } from "@/lib/formatTeamName";

const SHY = "­";

/** Fakes the page's line layout: the text wraps at the soft hyphen at
 *  `wrapIndex`, so a range spanning it reports rects on two lines. */
function fakeLayout(wrapIndex: number | null) {
  return jest.spyOn(document, "createRange").mockImplementation(() => {
    let start = 0;
    let end = 0;
    return {
      setStart: (_node: Node, offset: number) => {
        start = offset;
      },
      setEnd: (_node: Node, offset: number) => {
        end = offset;
      },
      getClientRects: () => {
        const spansWrap = wrapIndex !== null && start < wrapIndex && end > wrapIndex;
        return (spansWrap ? [{ top: 0 }, { top: 12 }] : [{ top: 0 }]) as unknown as DOMRectList;
      },
    } as unknown as Range;
  });
}

function label(text: string) {
  const source = document.createElement("div");
  source.innerHTML = `<span>${text}</span>`;
  return { source, clone: source.cloneNode(true) as HTMLElement };
}

afterEach(() => jest.restoreAllMocks());

describe("resolveSoftHyphens", () => {
  it("shows a real hyphen where the page wrapped and drops the others", () => {
    const text = formatTeamName("Charleston Southern");
    expect(text).toBe(`Charles${SHY}ton South${SHY}ern`);
    fakeLayout(text.indexOf(SHY));
    const { source, clone } = label(text);
    resolveSoftHyphens(source, clone);
    expect(clone.textContent).toBe("Charles-ton Southern");
    expect(source.textContent).toBe(text);
  });

  it("drops every soft hyphen when the name fit on one line", () => {
    fakeLayout(null);
    const { source, clone } = label(formatTeamName("Charleston Southern"));
    resolveSoftHyphens(source, clone);
    expect(clone.textContent).toBe("Charleston Southern");
  });

  it("leaves text without soft hyphens alone", () => {
    const createRange = fakeLayout(null);
    const { source, clone } = label("Gardner-Webb");
    resolveSoftHyphens(source, clone);
    expect(clone.textContent).toBe("Gardner-Webb");
    expect(createRange).not.toHaveBeenCalled();
  });
});
