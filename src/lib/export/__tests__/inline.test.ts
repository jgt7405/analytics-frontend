import { setInlinedSrc, withLoadedImages } from "../inline";

describe("setInlinedSrc", () => {
  it("replaces src and drops srcset and sizes so only the inlined copy can be drawn", () => {
    const img = document.createElement("img");
    img.src = "/_next/image/?url=%2Fimages%2Fteam_logos%2Fduke.png&w=3840&q=75";
    img.srcset = "/_next/image/?url=%2Fimages%2Fteam_logos%2Fduke.png&w=48&q=75 48w";
    img.sizes = "24px";

    setInlinedSrc(img, "data:image/png;base64,AAAA");

    expect(img.getAttribute("src")).toBe("data:image/png;base64,AAAA");
    expect(img.hasAttribute("srcset")).toBe(false);
    expect(img.hasAttribute("sizes")).toBe(false);
  });

  it("leaves an image without srcset otherwise unchanged", () => {
    const img = document.createElement("img");
    img.src = "/images/team_logos/duke.png";
    img.alt = "Duke";

    setInlinedSrc(img, "data:image/png;base64,BBBB");

    expect(img.getAttribute("src")).toBe("data:image/png;base64,BBBB");
    expect(img.alt).toBe("Duke");
  });
});

describe("withLoadedImages", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const addImage = (complete: boolean) => {
    const img = document.createElement("img");
    img.setAttribute("src", "/images/team_logos/duke.png");
    img.setAttribute("srcset", "/images/team_logos/duke.png 1x");
    img.loading = "lazy";
    Object.defineProperty(img, "complete", { get: () => complete });
    document.body.appendChild(img);
    return img;
  };

  it("sets aside images that never load during the capture, then restores them", async () => {
    const stuck = addImage(false);
    const loaded = addImage(true);
    let seen: (string | null)[] = [];

    const result = await withLoadedImages(async () => {
      seen = [stuck.getAttribute("src"), stuck.getAttribute("srcset"), loaded.getAttribute("src")];
      return "done";
    }, 10);

    expect(result).toBe("done");
    expect(seen).toEqual([null, null, "/images/team_logos/duke.png"]);
    expect(stuck.loading).toBe("eager");
    expect(stuck.getAttribute("src")).toBe("/images/team_logos/duke.png");
    expect(stuck.getAttribute("srcset")).toBe("/images/team_logos/duke.png 1x");
  });

  it("restores images when the capture throws", async () => {
    const stuck = addImage(false);
    await expect(
      withLoadedImages(async () => {
        throw new Error("boom");
      }, 10),
    ).rejects.toThrow("boom");
    expect(stuck.getAttribute("src")).toBe("/images/team_logos/duke.png");
  });
});
