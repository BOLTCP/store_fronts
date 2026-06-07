"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import { Lock, Search, Plus, Eye, Layers, Tag, ChevronRight, CheckCircle, Loader2, AlertCircle } from "lucide-react"
import { fetchCategoryTree, fetchMyGrants, extendCategory, type PimGrant } from "../storefront-actions"
import { fetchBrands } from "../actions"
import { BrandLogo } from "@/components/brand-logo"

type Cat = {
  uuid: string; cat_name: string | null; slug: string | null; path_string: string | null
  level: number | null; sort_order: number; is_platform: boolean
  created_by_storefront_uuid: string | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  spec_schema: any
}
type Brand = { uuid: string; brand_name: string | null; slug: string | null; is_featured: boolean | null; logo_url: string | null }

const specCount = (s: unknown): number => Array.isArray(s) ? s.length : 0

function grantCovers(grants: PimGrant[], pathString: string, key: "can_extend_categories" | "can_create_products") {
  return grants.some(g =>
    g[key] && (g.category_path == null || pathString === g.category_path || pathString.startsWith(g.category_path + "."))
  )
}

export function MyCatalogueSection() {
  const [cats, setCats] = useState<Cat[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [grants, setGrants] = useState<PimGrant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [brandSearch, setBrandSearch] = useState("")
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [extendTarget, setExtendTarget] = useState<Cat | null>(null)
  const [viewSpecs, setViewSpecs] = useState<Cat | null>(null)
  const [newName, setNewName] = useState("")
  const [formErr, setFormErr] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  async function reload() {
    setLoading(true); setError(null)
    try {
      const [c, g, b] = await Promise.all([fetchCategoryTree(), fetchMyGrants(), fetchBrands()])
      setCats(c as Cat[])
      setGrants(g)
      setBrands((b?.data ?? []) as Brand[])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load catalogue")
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { reload() }, [])

  const childrenOf = useMemo(() => {
    const map = new Map<string, Cat[]>()
    for (const c of cats) {
      const ps = c.path_string ?? ""
      const parent = ps.includes(".") ? ps.slice(0, ps.lastIndexOf(".")) : "__root__"
      if (!map.has(parent)) map.set(parent, [])
      map.get(parent)!.push(c)
    }
    for (const arr of map.values()) arr.sort((a, b) => (a.sort_order - b.sort_order) || (a.cat_name ?? "").localeCompare(b.cat_name ?? ""))
    return map
  }, [cats])

  const roots = childrenOf.get("__root__") ?? []
  const ownCount = cats.filter(c => !c.is_platform).length

  const filteredBrands = brands.filter(b => (b.brand_name ?? "").toLowerCase().includes(brandSearch.toLowerCase()))

  const toggle = (ps: string) => setExpanded(prev => {
    const next = new Set(prev); next.has(ps) ? next.delete(ps) : next.add(ps); return next
  })

  const submitExtend = () => {
    setFormErr(null)
    if (!extendTarget || !newName) { setFormErr("Name required."); return }
    const fd = new FormData()
    fd.set("cat_name", newName)
    fd.set("parent_uuid", extendTarget.uuid)
    startTransition(async () => {
      try {
        await extendCategory(fd)
        setExtendTarget(null); setNewName("")
        await reload()
      } catch (e) {
        setFormErr(e instanceof Error ? e.message : "Failed to extend category")
      }
    })
  }

  const renderNode = (c: Cat, depth: number) => {
    const ps = c.path_string ?? ""
    const kids = childrenOf.get(ps) ?? []
    const isOpen = expanded.has(ps)
    const canExtend = grantCovers(grants, ps, "can_extend_categories")
    return (
      <div key={c.uuid}>
        <div
          className="flex items-center justify-between rounded-lg hover:bg-indigo-50/40 transition-all group pr-2"
          style={{ paddingLeft: depth * 14 }}
        >
          <button onClick={() => toggle(ps)} className="flex items-center gap-1.5 px-2 py-2 min-w-0 flex-1 text-left">
            <ChevronRight className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-90" : ""} ${kids.length === 0 ? "opacity-0" : ""}`} />
            {!c.is_platform
              ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              : <Tag className="h-3.5 w-3.5 text-slate-300 shrink-0" />}
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-700 leading-tight truncate">
                {c.cat_name}{!c.is_platform && <span className="text-[10px] text-emerald-600 ml-1">(yours)</span>}
              </p>
              {specCount(c.spec_schema) > 0 && <p className="text-[10px] text-slate-400">{specCount(c.spec_schema)} spec fields</p>}
            </div>
          </button>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setViewSpecs(c)} title="View spec schema">
              <Eye className="h-3 w-3 text-slate-400" />
            </Button>
            {canExtend && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setExtendTarget(c)} title="Add subcategory">
                <Plus className="h-3 w-3 text-indigo-500" />
              </Button>
            )}
            {!canExtend && c.level === 1 && (
              <Lock className="h-3 w-3 text-slate-300" />
            )}
          </div>
        </div>
        {isOpen && kids.map(k => renderNode(k, depth + 1))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 rounded-xl px-4 py-3">
        <Lock className="h-4 w-4 text-indigo-500 shrink-0" />
        <p className="text-sm text-indigo-700">
          The platform catalogue is shared & governed. Where the platform has granted your store <strong>inheritance</strong>, you can extend a category with your own subcategories.
        </p>
        {ownCount > 0 && <Badge className="ml-auto bg-emerald-500 text-white border-0 shrink-0">{ownCount} yours</Badge>}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {!loading && grants.length === 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          No PIM inheritance grants yet. The platform admin controls which categories your store can extend.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                  <Layers className="h-4 w-4 text-violet-500" /> Platform Brands
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">{brands.length} brands available</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input placeholder="Search…" value={brandSearch} onChange={e => setBrandSearch(e.target.value)} className="pl-8 w-36 h-7 text-xs" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? <div className="py-10 text-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin inline" /></div> : (
              <div className="grid grid-cols-3 gap-2.5">
                {filteredBrands.map(brand => (
                  <div key={brand.uuid} className="group flex flex-col items-center gap-2 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all">
                    <div className="rounded-md bg-gradient-to-br from-indigo-400 to-violet-600 flex items-center justify-center shadow overflow-hidden">
                      {brand.slug
                        ? <BrandLogo slug={brand.slug} name={brand.brand_name} size="md" />
                        : <span className="text-xs font-bold text-white">{(brand.brand_name ?? "?").slice(0, 2).toUpperCase()}</span>}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-tight text-center">{brand.brand_name}</p>
                    {brand.is_featured && <Badge className="text-[9px] bg-amber-100 text-amber-600 border-0 px-1 h-3.5 font-bold">Featured</Badge>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
            
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Tag className="h-4 w-4 text-indigo-500" /> Platform Categories
            </CardTitle>
            <CardDescription className="text-xs">Browse the tree. Extend where you have inheritance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-0.5 max-h-[480px] overflow-y-auto">
            {loading ? <div className="py-10 text-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin inline" /></div>
              : roots.map(r => renderNode(r, 0))}
          </CardContent>
        </Card>
      </div>

      {extendTarget && (
        <Dialog open={!!extendTarget} onOpenChange={o => { if (!o) { setExtendTarget(null); setFormErr(null) } }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Plus className="h-4 w-4 text-indigo-500" /> Add Subcategory</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              {formErr && <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"><AlertCircle className="h-3.5 w-3.5" /> {formErr}</div>}
              <div className="bg-indigo-50 rounded-xl p-3">
                <p className="text-xs text-slate-500">Parent</p>
                <p className="text-sm font-semibold text-slate-700">{extendTarget.path_string}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">New subcategory name</Label>
                <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Gaming Phones" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline" disabled={pending}>Cancel</Button></DialogClose>
              <Button onClick={submitExtend} disabled={pending || !newName} className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0">
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {viewSpecs && (
        <Dialog open={!!viewSpecs} onOpenChange={o => { if (!o) setViewSpecs(null) }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Lock className="h-4 w-4 text-slate-400" /> {viewSpecs.cat_name} — Spec Schema</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {specCount(viewSpecs.spec_schema) === 0 && <p className="text-sm text-slate-400">No spec fields defined on this category.</p>}
              {Array.isArray(viewSpecs.spec_schema) && viewSpecs.spec_schema.map((f: { key: string; label?: string; type?: string }, i: number) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b last:border-0">
                  <span className="text-sm text-slate-700">{f.label ?? f.key}</span>
                  <Badge variant="outline" className="text-[10px]">{f.type ?? "text"}</Badge>
                </div>
              ))}
            </div>
            <DialogFooter><DialogClose asChild><Button variant="outline">Close</Button></DialogClose></DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
