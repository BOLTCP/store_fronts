"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import { Lock, Search, GitFork, Eye, Layers, Tag, ChevronRight, CheckCircle } from "lucide-react"

interface PlatformBrand {
  id: string
  name: string
  slug: string
  logo_placeholder: string
  is_featured: boolean
  categories: number
}

interface PlatformCategory {
  id: string
  name: string
  slug: string
  parent: string | null
  spec_fields: number
  forked: boolean
  children?: PlatformCategory[]
}

const BRANDS: PlatformBrand[] = [
  { id: "b1", name: "Samsung",  slug: "samsung",  logo_placeholder: "SM", is_featured: true,  categories: 8 },
  { id: "b2", name: "Xiaomi",   slug: "xiaomi",   logo_placeholder: "XI", is_featured: true,  categories: 6 },
  { id: "b3", name: "Apple",    slug: "apple",    logo_placeholder: "AP", is_featured: true,  categories: 5 },
  { id: "b4", name: "JBL",      slug: "jbl",      logo_placeholder: "JB", is_featured: false, categories: 3 },
  { id: "b5", name: "Anker",    slug: "anker",    logo_placeholder: "AN", is_featured: false, categories: 4 },
  { id: "b6", name: "Baseus",   slug: "baseus",   logo_placeholder: "BA", is_featured: false, categories: 5 },
]

const CATEGORIES: PlatformCategory[] = [
  {
    id: "c1", name: "Electronics", slug: "electronics", parent: null, spec_fields: 0, forked: false,
    children: [
      { id: "c1a", name: "Smartphones",    slug: "smartphones",    parent: "c1", spec_fields: 12, forked: true },
      { id: "c1b", name: "Laptops",        slug: "laptops",        parent: "c1", spec_fields: 15, forked: false },
      { id: "c1c", name: "Tablets",        slug: "tablets",        parent: "c1", spec_fields: 10, forked: false },
      { id: "c1d", name: "Wearables",      slug: "wearables",      parent: "c1", spec_fields: 8,  forked: false },
    ],
  },
  {
    id: "c2", name: "Audio", slug: "audio", parent: null, spec_fields: 0, forked: false,
    children: [
      { id: "c2a", name: "Earbuds",        slug: "earbuds",        parent: "c2", spec_fields: 9,  forked: true },
      { id: "c2b", name: "Headphones",     slug: "headphones",     parent: "c2", spec_fields: 11, forked: false },
      { id: "c2c", name: "Speakers",       slug: "speakers",       parent: "c2", spec_fields: 7,  forked: false },
    ],
  },
  {
    id: "c3", name: "Accessories", slug: "accessories", parent: null, spec_fields: 0, forked: false,
    children: [
      { id: "c3a", name: "Chargers",       slug: "chargers",       parent: "c3", spec_fields: 6,  forked: true },
      { id: "c3b", name: "Cables",         slug: "cables",         parent: "c3", spec_fields: 4,  forked: false },
      { id: "c3c", name: "Phone Cases",    slug: "phone-cases",    parent: "c3", spec_fields: 5,  forked: false },
    ],
  },
]

const BRAND_COLORS: Record<string, string> = {
  SM: "from-blue-500 to-blue-700",
  XI: "from-orange-400 to-rose-500",
  AP: "from-slate-600 to-slate-800",
  JB: "from-orange-500 to-amber-600",
  AN: "from-blue-400 to-cyan-500",
  BA: "from-indigo-400 to-violet-500",
}

export function MyCatalogueSection() {
  const [brandSearch, setBrandSearch] = useState("")
  const [categories, setCategories] = useState<PlatformCategory[]>(CATEGORIES)
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["c1", "c2", "c3"]))
  const [forkTarget, setForkTarget] = useState<PlatformCategory | null>(null)
  const [viewSpecs, setViewSpecs] = useState<PlatformCategory | null>(null)

  const filteredBrands = BRANDS.filter(b =>
    b.name.toLowerCase().includes(brandSearch.toLowerCase())
  )

  const forkCategory = (id: string) => {
    setCategories(prev => prev.map(cat => ({
      ...cat,
      children: cat.children?.map(child =>
        child.id === id ? { ...child, forked: true } : child
      ),
    })))
    setForkTarget(null)
  }

  const toggleExpand = (id: string) =>
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const forkedCount = categories.flatMap(c => c.children ?? []).filter(c => c.forked).length

  return (
    <div className="space-y-5">
      {/* Notice banner */}
      <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 rounded-xl px-4 py-3">
        <Lock className="h-4 w-4 text-indigo-500 shrink-0" />
        <p className="text-sm text-indigo-700">
          This is a <strong>read-only</strong> view of the platform catalogue. Fork a category into your store to start listing products under it.
        </p>
        {forkedCount > 0 && (
          <Badge className="ml-auto bg-indigo-500 text-white border-0 shrink-0">{forkedCount} forked</Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ── Platform Brands ── */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                  <Layers className="h-4 w-4 text-violet-500" /> Platform Brands
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">{BRANDS.length} brands available</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search…"
                  value={brandSearch}
                  onChange={e => setBrandSearch(e.target.value)}
                  className="pl-8 w-36 h-7 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2.5">
              {filteredBrands.map(brand => (
                <div
                  key={brand.id}
                  className="group flex flex-col items-center gap-2 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all cursor-default"
                >
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${BRAND_COLORS[brand.logo_placeholder] ?? "from-slate-400 to-slate-600"} flex items-center justify-center shadow`}>
                    <span className="text-xs font-bold text-white">{brand.logo_placeholder}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-slate-700 leading-tight">{brand.name}</p>
                    <p className="text-[10px] text-slate-400">{brand.categories} cats</p>
                  </div>
                  {brand.is_featured && (
                    <Badge className="text-[9px] bg-amber-100 text-amber-600 border-0 px-1 h-3.5 font-bold">Featured</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── Platform Categories ── */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Tag className="h-4 w-4 text-indigo-500" /> Platform Categories
            </CardTitle>
            <CardDescription className="text-xs">Fork a category to list products in it.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {categories.map(group => (
              <div key={group.id}>
                {/* Parent row */}
                <button
                  onClick={() => toggleExpand(group.id)}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors uppercase tracking-wide"
                >
                  <ChevronRight className={`h-3.5 w-3.5 transition-transform ${expanded.has(group.id) ? "rotate-90" : ""}`} />
                  {group.name}
                </button>

                {/* Children */}
                {expanded.has(group.id) && group.children?.map(child => (
                  <div
                    key={child.id}
                    className="flex items-center justify-between ml-5 pl-3 pr-2 py-2 border-l-2 border-slate-100 hover:border-indigo-300 rounded-r-lg hover:bg-indigo-50/40 transition-all group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {child.forked
                        ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        : <div className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 shrink-0" />
                      }
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-700 leading-tight">{child.name}</p>
                        <p className="text-[10px] text-slate-400">{child.spec_fields} spec fields</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost" size="icon" className="h-6 w-6"
                        onClick={() => setViewSpecs(child)}
                        title="View spec schema"
                      >
                        <Eye className="h-3 w-3 text-slate-400" />
                      </Button>
                      {!child.forked && (
                        <Button
                          variant="ghost" size="icon" className="h-6 w-6"
                          onClick={() => setForkTarget(child)}
                          title="Fork into my store"
                        >
                          <GitFork className="h-3 w-3 text-indigo-500" />
                        </Button>
                      )}
                      {child.forked && (
                        <Badge className="text-[9px] bg-emerald-100 text-emerald-600 border-0 h-4 px-1.5 font-bold">Forked</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ── Fork Confirm Dialog ── */}
      {forkTarget && (
        <Dialog open={!!forkTarget} onOpenChange={o => { if (!o) setForkTarget(null) }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <GitFork className="h-4 w-4 text-indigo-500" /> Fork Category
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="bg-indigo-50 rounded-xl p-3">
                <p className="text-sm font-semibold text-slate-700">{forkTarget.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{forkTarget.spec_fields} platform-defined spec fields will be inherited.</p>
              </div>
              <p className="text-sm text-slate-600">
                Forking this category lets you list products under <strong>{forkTarget.name}</strong> in your store. You can add custom spec fields on top of the platform defaults.
              </p>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button
                onClick={() => forkCategory(forkTarget.id)}
                className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600"
              >
                <GitFork className="h-3.5 w-3.5 mr-1.5" /> Fork into My Store
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Spec Preview Dialog ── */}
      {viewSpecs && (
        <Dialog open={!!viewSpecs} onOpenChange={o => { if (!o) setViewSpecs(null) }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-400" /> {viewSpecs.name} — Spec Schema
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">These fields are platform-defined and will be available in Spec Editor.</p>
              {Array.from({ length: viewSpecs.spec_fields }, (_, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b last:border-0">
                  <span className="text-sm text-slate-700">Field {i + 1}</span>
                  <Badge variant="outline" className="text-[10px]">text</Badge>
                </div>
              ))}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
