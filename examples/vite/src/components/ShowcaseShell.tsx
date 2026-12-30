import { useMemo, useState, type ReactNode } from "react";
import {
  PolyFormComponentCard,
  PolyFormNavigation,
  type NavigationSection,
} from "@simplishelf/polyform";

export interface ShowcaseItem {
  id: string;
  name: string;
  description: string;
  tags?: readonly string[];
  code?: string;
  allowDeviceToggle?: boolean;
  render: () => ReactNode;
}

export interface ShowcaseSection {
  id: string;
  group: string;
  label: string;
  description: string;
  icon: ReactNode;
  verified?: boolean;
  items: readonly ShowcaseItem[];
}

export interface ShowcaseShellProps {
  sections: readonly ShowcaseSection[];
  version?: string;
}

export function ShowcaseShell({ sections, version = "v0.2.9" }: Readonly<ShowcaseShellProps>) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  const totalComponents = useMemo(
    () => sections.reduce((sum, section) => sum + (section.id === "introduction" ? 0 : section.items.length), 0),
    [sections],
  );

  const activeSection = sections.find((section) => section.id === activeId) ?? sections[0] ?? null;
  const isIntro = activeSection?.id === "introduction";

  const navSections = useMemo<NavigationSection[]>(() => {
    const map = new Map<string, ShowcaseSection[]>();
    for (const section of sections) {
      const list = map.get(section.group) ?? [];
      list.push(section);
      map.set(section.group, list);
    }
    return [...map.entries()].map(([groupName, groupSections]) => ({
      id: groupName.toLowerCase().replace(/\s+/g, "-"),
      label: groupName,
      entries: groupSections.map((section) => ({
        id: section.id,
        label: section.label,
        customIcon: section.verified ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {section.icon}
          </span>
        ) : (
          section.icon
        ),
        count: section.id === "introduction" ? undefined : section.items.length,
      })),
    }));
  }, [sections]);

  return (
    <PolyFormNavigation
      brand={{ name: "", logoUrl: "/threadcraft-logo.png" }}
      sections={navSections}
      activeEntryId={activeSection?.id ?? activeId}
      sidebarMaxHeight="calc(100vh - 60px)"
      onNavigate={(entry) => {
        setActiveId(entry.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      labels={{
        navigation: "ThreadCraft components",
        collapse: "Collapse navigation",
        expand: "Expand navigation",
        brandMarkAlt: "ThreadCraft",
      }}
      theme={{
        accentColor: "#087d70",
        accentSoftColor: "#eef8f3",
        textColor: "#173e2c",
        mutedColor: "#5c7268",
        borderColor: "#dce9df",
        surfaceColor: "#ffffff",
      }}
    >
      <div className="tc-main">
        {activeSection && (
          <>
            <div
              className="tc-section-header"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexWrap: "wrap",
                padding: "18px 22px",
                borderRadius: 14,
                border: "1px solid #dce9df",
                background: "#ffffff",
                marginBottom: 20,
              }}
            >
              <div>
                <h1 style={{ margin: "0 0 4px" }}>{activeSection.label}</h1>
                <p style={{ margin: 0 }}>{activeSection.description}</p>
              </div>
              {isIntro && (
                <div className="tc-stats">
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: "1px solid #c6e2d5",
                      background: "#eef8f3",
                      color: "#087d70",
                      fontSize: 11,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {version}
                  </span>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: "1px solid #dce9df",
                      background: "#f4f9f6",
                      color: "#173e2c",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.03em",
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {totalComponents} Components
                  </span>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: "1px solid #dce9df",
                      background: "#f4f9f6",
                      color: "#173e2c",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.03em",
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {sections.length} Sections
                  </span>
                </div>
              )}
            </div>

            <div className="tc-cards">
              {activeSection.items.map((item) => (
                <PolyFormComponentCard
                  key={item.id}
                  id={item.id}
                  title={item.name}
                  subtitle={item.description}
                  code={item.code ?? ""}
                  showModeTabs={!isIntro && Boolean(item.code)}
                  showDeviceTabs={!isIntro && Boolean(item.allowDeviceToggle)}
                  preview={() =>
                    item.allowDeviceToggle ? (
                      <div style={{ height: 700, minHeight: 520, display: "flex", flexDirection: "column" }}>
                        {item.render()}
                      </div>
                    ) : (
                      item.render()
                    )
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </PolyFormNavigation>
  );
}
