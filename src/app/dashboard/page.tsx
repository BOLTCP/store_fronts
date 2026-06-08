"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { signOutStoreFront } from "../auth/signout/route"
import { DashboardHomeSection } from "./components/dashboard-home-section"
import { MyProductsSection } from "./components/my-products-section"
import { MyCatalogueSection } from "./components/my-catalogue-s"
import { SpecEditorSection } from "./components/spec-editor-section"
import { MediaManagerSection } from "./components/media-manager-section"
import { StorefrontOrdersSection } from "./components/orders-section"
import { StaffSection } from "./components/staff-section"
import { SettingsSection } from "./components/settings-section"
import {
  LayoutDashboard, Package, BookOpen, SlidersHorizontal, ImageIcon,
  ShoppingCart, Users, Settings, Store, Bell,
} from "lucide-react"

const TABS = [
  { key: "home",        label: "Dashboard",     Icon: LayoutDashboard },
  { key: "catalogue",   label: "My Catalogue",   Icon: BookOpen },
  { key: "products",    label: "My Products",    Icon: Package },
  { key: "spec-editor", label: "Spec Editor",    Icon: SlidersHorizontal },
  { key: "media",       label: "Media Manager",  Icon: ImageIcon },
  { key: "orders",      label: "Orders",         Icon: ShoppingCart },
  { key: "staff",       label: "Staff",          Icon: Users },
  { key: "settings",    label: "Settings",       Icon: Settings },
] as const

type TabKey = (typeof TABS)[number]["key"]

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("home")
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined)

  return (
    <div className="flex min-h-screen">
      {/* ── Sidebar ── */}
      <aside className="w-64 shrink-0 flex flex-col bg-gradient-to-b from-slate-950 via-indigo-950 to-violet-950">
        {/* Store header */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-lg shadow-violet-900/50 shrink-0">
              <Store className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight truncate">Tech Bazaar</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-[11px] text-indigo-300 font-medium">Pro Plan · Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5 pt-4">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                activeTab === key
                  ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold shadow-lg shadow-indigo-900/50"
                  : "text-indigo-200/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${activeTab === key ? "text-white" : "text-indigo-400"}`} />
              <span className="flex-1">{label}</span>
              {key === "orders" && (
                <Badge className="text-[10px] h-4 px-1.5 bg-rose-500 text-white border-0 font-bold ml-auto">3</Badge>
              )}
            </button>
          ))}
        </nav>

        {/* Sign out */}
        <div className="p-3 border-t border-white/10">
          <form action={signOutStoreFront}>
            <Button
              variant="outline"
              size="sm"
              className="w-full border-white/20 text-indigo-200 hover:bg-white/10 hover:text-white bg-transparent"
              type="submit"
            >
              Sign Out
            </Button>
          </form>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 h-screen overflow-auto bg-slate-50">
        {/* Topbar */}
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b px-6 py-3.5 flex items-center justify-between">
          <h1 className="text-base font-bold text-slate-800">
            {TABS.find(t => t.key === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 relative text-slate-500 hover:text-slate-800">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </Button>
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow">
              TB
            </div>
          </div>
        </div>

        <div className="p-6">
          {activeTab === "home"        && <DashboardHomeSection />}
          {activeTab === "products"    && <MyProductsSection selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory} />}
          {activeTab === "catalogue"   && <MyCatalogueSection onSelectCategory={(uuid) => { setSelectedCategory(uuid); setActiveTab("products") }} />}
          {activeTab === "spec-editor" && <SpecEditorSection />}
          {activeTab === "media"       && <MediaManagerSection />}
          {activeTab === "orders"      && <StorefrontOrdersSection />}
          {activeTab === "staff"       && <StaffSection />}
          {activeTab === "settings"    && <SettingsSection />}
        </div>
      </main>
    </div>
  )
}
