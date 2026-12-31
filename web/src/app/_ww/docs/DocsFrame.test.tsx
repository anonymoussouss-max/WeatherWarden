import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ApiDocPage from "@/app/docs/api/page";
import DocsPage from "@/app/docs/page";
import DocPage from "@/app/docs/[slug]/page";
import { DOCS } from "@/lib/ww/docs";

afterEach(cleanup);

const page = async (slug: string) => render(await DocPage({ params: Promise.resolve({ slug }) }));

describe("docs page nav and hub cards", () => {
  it("lists every docs page on a docs page, links the others and marks the current one", async () => {
    for (const d of DOCS.filter((d) => d.slug !== "api")) {
      const { unmount } = await page(d.slug);
      const nav = screen.getByTestId("docs-nav");
      const current = within(nav).getByText(d.title);
      expect(current).toHaveAttribute("aria-current", "page");
      expect(within(nav).queryByRole("link", { name: d.title })).toBeNull();
      for (const other of DOCS.filter((o) => o.slug !== d.slug)) {
        expect(within(nav).getByRole("link", { name: other.title })).toHaveAttribute("href", `/docs/${other.slug}`);
      }
      unmount();
    }
    render(<ApiDocPage />);
    const nav = screen.getByTestId("docs-nav");
    expect(within(nav).getByText("API")).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/docs/faq");
  });

  it("the docs hub shows a card per page with its one-line description", () => {
    render(<DocsPage />);
    const list = screen.getByTestId("docs-list");
    expect(within(list).getAllByRole("link")).toHaveLength(DOCS.length);
    for (const d of DOCS) {
      const link = within(list).getByRole("link", { name: new RegExp(`^${d.title}`) });
      expect(link).toHaveAttribute("href", `/docs/${d.slug}`);
      expect(link).toHaveTextContent(d.summary);
    }
  });
});

describe("previous and next links on the docs pages", () => {
  it("follow the order of DOCS, with none before the first page and none after the last", async () => {
    const order = DOCS.map((d) => d.slug);
    for (const slug of order.filter((s) => s !== "api")) {
      const { unmount } = await page(slug);
      const nav = screen.getByTestId("docs-pager");
      const i = order.indexOf(slug);
      const prev = within(nav).queryByRole("link", { name: /^previous/ });
      const next = within(nav).queryByRole("link", { name: /^next/ });
      if (i === 0) expect(prev).toBeNull();
      else expect(prev).toHaveAttribute("href", `/docs/${order[i - 1]}`);
      if (i === order.length - 1) expect(next).toBeNull();
      else expect(next).toHaveAttribute("href", `/docs/${order[i + 1]}`);
      unmount();
    }
  });

  it("the API page has them too, between data and methods and the MCP page", () => {
    render(<ApiDocPage />);
    const nav = screen.getByTestId("docs-pager");
    expect(within(nav).getByRole("link", { name: /^previous/ })).toHaveAttribute("href", "/docs/data-and-methods");
    expect(within(nav).getByRole("link", { name: /^next/ })).toHaveAttribute("href", "/docs/mcp");
  });
});

describe("researcher mode and the client packages", () => {
  it("getting started shows the three packages with an install line and a three line example each", async () => {
    await page("getting-started");
    const packages = screen.getByTestId("client-packages");
    expect(within(packages).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["TypeScript", "Python", "MCP server"]);
    for (const install of ["npm install weatherwarden", "pip install weatherwarden", "npx weatherwarden-mcp"]) expect(packages).toHaveTextContent(install);
    expect(packages).toHaveTextContent(`import { WeatherWarden } from "weatherwarden";`);
    expect(packages).toHaveTextContent("from weatherwarden import WeatherWarden");
    expect(document.querySelector("[data-copy-slot]")).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Researcher mode" })).toBeInTheDocument();
  });

  it("the docs pages name one mode with a login and the website with none", async () => {
    for (const slug of ["getting-started", "faq", "mcp"]) {
      const { container, unmount } = await page(slug);
      expect(container.textContent, slug).toMatch(/Researcher mode|researcher mode/);
      expect(container.textContent, slug).not.toMatch(/research mode|developer mode/i);
      unmount();
    }
    const faq = await page("faq");
    expect(faq.container.textContent).toContain("The website needs no login");
    expect(faq.container.textContent).not.toMatch(/Mac app/);
  });
});
