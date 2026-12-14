import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { h } from "vue";
import {
  UiSidebar,
  UiSidebarGroup,
  UiSidebarHeader,
  UiSidebarIconButton,
  UiSidebarItem,
} from ".";

const item = () =>
  h(
    UiSidebarItem,
    { href: "#a", icon: "gear" },
    { default: () => "Settings", trailing: () => "New" },
  );

const sidebar = (collapsed: boolean, content = item) =>
  mount(UiSidebar, { props: { collapsed }, slots: { default: content } });

describe("UiSidebarItem", () => {
  it("is a link with an href, a button without, and renders `as` when given", () => {
    const link = mount(UiSidebarItem, {
      attrs: { href: "#a" },
      slots: { default: "A" },
    });
    const button = mount(UiSidebarItem, { slots: { default: "B" } });
    const custom = mount(UiSidebarItem, {
      props: { as: "div" },
      slots: { default: "C" },
    });

    const item = (wrapper: typeof link) => wrapper.find(".ui-sidebar-item");

    expect(item(link).element.tagName).toBe("A");
    expect(item(link).attributes("href")).toBe("#a");
    expect(item(button).element.tagName).toBe("BUTTON");
    expect(item(button).attributes("type")).toBe("button");
    expect(item(custom).element.tagName).toBe("DIV");
  });

  it("shows its label and trailing content outside a collapsed sidebar", () => {
    const wrapper = sidebar(false);

    expect(wrapper.find(".ui-sidebar-item__label").text()).toBe("Settings");
    expect(wrapper.find(".ui-sidebar-item__trailing").text()).toBe("New");
  });

  it("keeps its label as the one accessible name, and drops trailing content, when collapsed", () => {
    const wrapper = sidebar(true);

    expect(wrapper.find(".ui-sidebar-item--collapsed").exists()).toBe(true);
    expect(wrapper.findAll(".ui-sidebar-item__label")).toHaveLength(1);
    expect(wrapper.find("a").text()).toBe("Settings");
    expect(wrapper.find(".ui-sidebar-item__trailing").exists()).toBe(false);
  });
});

describe("UiSidebarItem nudge", () => {
  const row = (nudge?: number) =>
    mount(UiSidebarItem, {
      props: { icon: "tray", nudge },
      attrs: { href: "#a" },
      slots: { default: "Assigned to me" },
    });
  const arrow = (wrapper: ReturnType<typeof row>) =>
    wrapper.find(".ui-sidebar-item__arrival");

  it("shows no arrow until the number changes", () => {
    expect(arrow(row()).exists()).toBe(false);
    expect(arrow(row(3)).exists()).toBe(false);
  });

  it("drops an arrow over the icon on a change, and removes it when its animation ends", async () => {
    const wrapper = row(0);

    await wrapper.setProps({ nudge: 1 });
    expect(arrow(wrapper).exists()).toBe(true);
    expect(arrow(wrapper).attributes("aria-hidden")).toBe("true");

    await arrow(wrapper).trigger("animationend");
    expect(arrow(wrapper).exists()).toBe(false);
  });

  it("restarts with a new arrow when a second change comes while the first is playing", async () => {
    const wrapper = row(0);

    await wrapper.setProps({ nudge: 1 });
    const first = arrow(wrapper).element;

    await wrapper.setProps({ nudge: 2 });
    expect(arrow(wrapper).exists()).toBe(true);
    expect(arrow(wrapper).element).not.toBe(first);
  });

  it("leaves the icon and the label untouched", async () => {
    const wrapper = row(0);
    const before = wrapper.find(".ui-sidebar-item > .ui-icon").classes();

    await wrapper.setProps({ nudge: 1 });

    expect(wrapper.find(".ui-sidebar-item > .ui-icon").classes()).toEqual(
      before,
    );
    expect(wrapper.find(".ui-sidebar-item__label").text()).toBe(
      "Assigned to me",
    );
  });
});

describe("UiSidebarGroup", () => {
  const group = (collapsed: boolean, open: boolean) =>
    sidebar(collapsed, () =>
      h(
        UiSidebarGroup,
        { icon: "database", label: "Records", open },
        { default: () => h("p", "Body"), actions: () => h("i", "Action") },
      ),
    );

  it("toggles through v-model:open and reflects it in aria-expanded", async () => {
    const wrapper = mount(UiSidebarGroup, {
      props: { icon: "database", label: "Records", open: false },
      slots: { default: "<p>Body</p>" },
    });
    const toggle = wrapper.find("button");

    expect(toggle.attributes("aria-expanded")).toBe("false");
    expect(wrapper.find("p").exists()).toBe(false);

    await toggle.trigger("click");

    expect(wrapper.emitted("update:open")).toEqual([[true]]);

    await wrapper.setProps({ open: true });

    expect(toggle.attributes("aria-expanded")).toBe("true");
    expect(wrapper.find("p").exists()).toBe(true);
  });

  it("renders only its icon, never its body or actions, in a collapsed sidebar", () => {
    const wrapper = group(true, true);

    expect(wrapper.find(".ui-sidebar-group__body").exists()).toBe(false);
    expect(wrapper.find(".ui-sidebar-group__actions").exists()).toBe(false);
    expect(wrapper.find(".ui-sidebar-group__label").exists()).toBe(false);
    expect(wrapper.find(".ui-visually-hidden").text()).toBe("Records");
  });
});

describe("UiSidebarHeader", () => {
  it("hides its actions in a collapsed sidebar, so callers need not", () => {
    const header = () =>
      h(UiSidebarHeader, null, {
        default: () => "Brand",
        actions: () => h("b", "Act"),
      });

    expect(
      sidebar(false, header).find(".ui-sidebar-header__actions").exists(),
    ).toBe(true);
    expect(
      sidebar(true, header).find(".ui-sidebar-header__actions").exists(),
    ).toBe(false);
  });
});

describe("the indicator dot", () => {
  const flagged = (
    collapsed: boolean,
    props: Record<string, unknown> = { indicator: true },
  ) =>
    sidebar(collapsed, () =>
      h(
        UiSidebarItem,
        { href: "#a", icon: "gear", ...props },
        { default: () => "Inbox" },
      ),
    );

  it("replaces the dropped trailing content with a dot on the icon in a collapsed sidebar", () => {
    const wrapper = flagged(true);

    expect(wrapper.find(".ui-sidebar-item__indicator").exists()).toBe(true);
    expect(
      wrapper.find(".ui-sidebar-item__indicator").attributes("aria-hidden"),
    ).toBe("true");
    expect(wrapper.text()).toBe("Inbox");
  });

  it("is not shown in an expanded sidebar, where the trailing content says it", () => {
    expect(flagged(false).find(".ui-sidebar-item__indicator").exists()).toBe(
      false,
    );
  });

  it("is only drawn for a row that asks for it, and never on an account row", () => {
    expect(flagged(true, {}).find(".ui-sidebar-item__indicator").exists()).toBe(
      false,
    );
    expect(
      flagged(true, { indicator: true, variant: "account" })
        .find(".ui-sidebar-item__indicator")
        .exists(),
    ).toBe(false);
  });
});

describe("the collapsed rail label pill", () => {
  const hover = async (variant: "product" | "account", collapsed: boolean) => {
    const wrapper = mount(UiSidebar, {
      props: { collapsed },
      slots: {
        default: () =>
          h(
            UiSidebarItem,
            { href: "#a", icon: "gear", variant },
            () => "Settings",
          ),
      },
      attachTo: document.body,
    });

    await wrapper.get("a").trigger("mouseenter");

    const pill = document.body.querySelector(".ui-sidebar-tooltip");
    wrapper.unmount();

    return pill?.textContent?.trim() ?? null;
  };

  it("names the row on hover, only while the sidebar is collapsed", async () => {
    expect(await hover("product", true)).toBe("Settings");
    expect(await hover("product", false)).toBeNull();
  });

  it("is not shown for account rows, which have their own collapsed form", async () => {
    expect(await hover("account", true)).toBeNull();
  });
});

describe("UiSidebar monochrome", () => {
  it("is only on when asked for, whether the rail is collapsed or not", () => {
    const rail = (props: { collapsed?: boolean; monochrome?: boolean }) =>
      mount(UiSidebar, { props }).find(".ui-sidebar");

    expect(rail({ collapsed: true }).classes()).not.toContain(
      "ui-sidebar--monochrome",
    );
    expect(rail({ collapsed: true, monochrome: true }).classes()).toContain(
      "ui-sidebar--monochrome",
    );
    expect(rail({ monochrome: true }).classes()).toContain(
      "ui-sidebar--monochrome",
    );
  });
});

describe("UiSidebarIconButton", () => {
  const button = (collapsed: boolean, props: { active?: boolean } = {}) =>
    mount(UiSidebar, {
      props: { collapsed },
      slots: {
        default: () =>
          h(UiSidebarIconButton, {
            icon: "gear",
            label: "Administrator",
            ...props,
          }),
      },
      attachTo: document.body,
    });

  it("is named by its label and passes its listeners to the button", async () => {
    const onClick = vi.fn();
    const wrapper = mount(UiSidebarIconButton, {
      props: { icon: "sign-out", label: "Exit" },
      attrs: { onClick },
    });

    await wrapper.get("button").trigger("click");

    expect(wrapper.get("button").attributes("aria-label")).toBe("Exit");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("shows its label pill on hover, only while the sidebar is collapsed", async () => {
    const pillAfterHover = async (collapsed: boolean) => {
      const wrapper = button(collapsed);
      await wrapper.get("button").trigger("mouseenter");
      const pill =
        document.body
          .querySelector(".ui-sidebar-tooltip")
          ?.textContent?.trim() ?? null;
      wrapper.unmount();

      return pill;
    };

    expect(await pillAfterHover(true)).toBe("Administrator");
    expect(await pillAfterHover(false)).toBeNull();
  });

  it("reports whether it is pressed only when it has an active state", () => {
    expect(
      button(false, { active: true }).get("button").attributes("aria-pressed"),
    ).toBe("true");
    expect(
      button(false).get("button").attributes("aria-pressed"),
    ).toBeUndefined();
  });
});

describe("opening the collapsed sidebar", () => {
  const mountRail = (collapsed: boolean) =>
    mount(UiSidebar, {
      props: { collapsed },
      slots: {
        default: () => [
          h(
            UiSidebarItem,
            { variant: "list", icon: "push-pin", href: "#pinned" },
            () => "Pinned",
          ),
          h(
            UiSidebarItem,
            { icon: "files", href: "#documents" },
            () => "Documents",
          ),
          h(UiSidebarGroup, { icon: "database", label: "Records", open: true }),
        ],
      },
    });

  it("asks to open when a list row or a group is clicked in the narrow rail", async () => {
    const wrapper = mountRail(true);

    await wrapper.get('a[href="#pinned"]').trigger("click");
    await wrapper.get(".ui-sidebar-group__toggle").trigger("click");

    expect(wrapper.emitted("update:collapsed")).toEqual([[false], [false]]);
  });

  it("never navigates from a list row, collapsed or not", () => {
    for (const collapsed of [true, false]) {
      const wrapper = mountRail(collapsed);
      const click = new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      });
      wrapper.get('a[href="#pinned"]').element.dispatchEvent(click);

      expect(click.defaultPrevented).toBe(true);
    }
  });

  it("leaves other rows, and the expanded sidebar, alone", async () => {
    const collapsed = mountRail(true);
    await collapsed.get('a[href="#documents"]').trigger("click");
    const expanded = mountRail(false);
    await expanded.get('a[href="#pinned"]').trigger("click");

    expect(collapsed.emitted("update:collapsed")).toBeUndefined();
    expect(expanded.emitted("update:collapsed")).toBeUndefined();
  });
});
