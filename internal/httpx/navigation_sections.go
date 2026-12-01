package httpx

import (
	"slices"
	"strings"
)

// NavigationSection presents the authorized, personalized registry without
// changing IDs, routes, permissions or stored preferences.
type NavigationSection struct {
	Key, LabelKey, Icon, Href string
	Active                    bool
	Groups                    []NavigationTabGroup
}
type NavigationTabGroup struct {
	Key, LabelKey, Href string
	Active              bool
	Items               []NavItem
}

func navigationBucket(it NavItem) (string, string) {
	switch it.ID {
	case "dashboard":
		return "home", "home"
	case "canvases", "workagents.workspace", "workagents.design-reviews", "workagents.channels":
		return "canvas", "canvas"
	case "menus", "appearance.overview":
		return "site", "site-pages"
	case "redirects", "settings.seo", "builder.readiness":
		return "site", "site-search"
	case "users", "roles":
		return "settings", "team"
	}
	switch it.Group {
	case "content", "structure":
		return "content", it.Group
	case "appearance":
		return "site", "site-design"
	case "site":
		return "site", "site-analytics"
	case "agents":
		return "canvas", "canvas"
	case "inbox":
		return "inbox", "inbox"
	case "commerce":
		return "commerce", "commerce"
	case "system":
		return "operations", "system"
	case "integrations":
		return "integrations", "integrations"
	case "settings":
		return "settings", "settings"
	default:
		if it.Group == "" {
			return "settings", "other"
		}
		return "settings", "module:" + it.Group
	}
}
func navPathMatches(p, href string) bool {
	if href == "/admin/site-design" && (p == "/admin/appearance/identity" || p == "/admin/site-builder" || strings.HasPrefix(p, "/admin/site-builder/")) {
		return true
	}
	return href != "" && (p == href || (href != "/admin" && strings.HasPrefix(p, strings.TrimSuffix(href, "/")+"/")))
}
func navigationLocation(items []NavItem, p string) (string, string) {
	var best NavItem
	for _, it := range items {
		if navPathMatches(p, it.Href) && len(it.Href) > len(best.Href) {
			best = it
		}
	}
	if best.ID != "" {
		return navigationBucket(best)
	}
	alias := ""
	switch {
	case p == "/admin/site-builder" || strings.HasPrefix(p, "/admin/site-builder/") || p == "/admin/appearance/identity":
		alias = "site-builder"
	case p == "/admin/navigation":
		return "settings", "settings"
	case p == "/admin/website" || strings.HasPrefix(p, "/admin/builder/"):
		// Match only sections backed by an authorized navigation entry.
		var firstWebsiteGroup string
		for _, it := range items {
			section, group := navigationBucket(it)
			if p != "/admin/website" && section == "site" && group == "site-design" {
				return section, group
			}
			if section == "site" && (p != "/admin/website" || group != "site-design") {
				if group == "site-pages" && p == "/admin/website" {
					return section, group
				}
				if firstWebsiteGroup == "" {
					firstWebsiteGroup = group
				}
			}
		}
		if firstWebsiteGroup != "" {
			return "site", firstWebsiteGroup
		}
	case p == "/admin/settings/mail" || p == "/admin/settings/ai":
		alias = "settings"
	}
	for _, it := range items {
		if it.ID == alias && alias != "" {
			return navigationBucket(it)
		}
	}
	return "", ""
}
func navigationSections(groups []NavGroup, authorized []NavItem, p string, preferred []string) []NavigationSection {
	defs := []NavigationSection{
		{Key: "home", LabelKey: "core.nav.section.home", Icon: "layout-dashboard"},
		{Key: "content", LabelKey: "core.nav.section.content", Icon: "files"},
		{Key: "site", LabelKey: "core.nav.section.site-design", Icon: "palette"},
		{Key: "inbox", LabelKey: "core.nav.section.inbox", Icon: "inbox"},
		{Key: "commerce", LabelKey: "core.nav.section.commerce", Icon: "shopping-bag"},
		{Key: "canvas", LabelKey: "core.nav.section.canvas", Icon: "bot"},
		{Key: "operations", LabelKey: "core.nav.group.system", Icon: "activity"},
		{Key: "integrations", LabelKey: "core.nav.group.integrations", Icon: "layers"},
		{Key: "settings", LabelKey: "core.nav.section.settings", Icon: "settings"},
	}
	activeSection, activeGroup := navigationLocation(authorized, p)
	rank := map[string]int{}
	for i, k := range preferred {
		if _, ok := rank[k]; !ok {
			rank[k] = i
		}
	}
	sectionRank := map[string]int{}
	for _, group := range groups {
		for _, it := range group.Items {
			section, tab := navigationBucket(it)
			for i := range defs {
				if defs[i].Key != section {
					continue
				}
				sec := &defs[i]
				sec.Active = section == activeSection
				// The first page is the destination. Without a personal order, a
				// section's own landing page (an item whose ID is the section key,
				// such as General settings) wins: otherwise "Settings" opened
				// whichever settings page sorted first, e.g. Analytics. A user who
				// arranged their navigation keeps their own first page.
				if sec.Href == "" || (len(preferred) == 0 && (it.ID == section || section == "site" && it.ID == "site-builder" || section == "integrations" && it.ID == "settings.integrations" || section == "operations" && it.ID == "system.operations")) {
					sec.Href = it.Href
				}
				if r, ok := rank[it.Group]; ok {
					if old, seen := sectionRank[section]; !seen || r < old {
						sectionRank[section] = r
					}
				}
				j := slices.IndexFunc(sec.Groups, func(g NavigationTabGroup) bool { return g.Key == tab })
				if j < 0 {
					label := "core.nav.group." + tab
					switch tab {
					case "canvas", "inbox", "commerce", "home":
						label = sec.LabelKey
					case "team":
						label = "core.nav.section.team"
					case "other":
						label = "core.nav.section.other"
					default:
						if strings.HasPrefix(tab, "module:") {
							label = "core.nav.group." + strings.TrimPrefix(tab, "module:")
						}
					}
					sec.Groups = append(sec.Groups, NavigationTabGroup{Key: tab, LabelKey: label, Href: it.Href, Active: sec.Active && tab == activeGroup})
					j = len(sec.Groups) - 1
				}
				if it.ID == "menus" {
					sec.Groups[j].Href = "/admin/website"
				}
				if it.ID == "site-builder" && len(preferred) == 0 {
					sec.Groups[j].Href = it.Href
				}
				sec.Groups[j].Items = append(sec.Groups[j].Items, it)
			}
		}
	}
	var out []NavigationSection
	for _, sec := range defs {
		if len(sec.Groups) > 0 {
			if sec.Key == "commerce" && len(sec.Groups) == 1 && len(sec.Groups[0].Items) == 1 && sec.Groups[0].Items[0].ID == "saas" {
				sec.LabelKey = "saas.nav"
				sec.Icon = "boxes"
				sec.Groups[0].LabelKey = "saas.nav"
			}
			out = append(out, sec)
		}
	}
	// Map personal group ranks onto merged sections without rewriting preferences.
	if len(preferred) > 0 {
		slices.SortStableFunc(out, func(a, b NavigationSection) int {
			ra, oka := sectionRank[a.Key]
			rb, okb := sectionRank[b.Key]
			if !oka && !okb {
				return 0
			}
			if !oka {
				return 1
			}
			if !okb {
				return -1
			}
			return ra - rb
		})
	}
	return out
}
