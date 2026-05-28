"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Upload, Trash2, ImageIcon, Link as LinkIcon, Search, HardDrive } from "lucide-react"

type MediaFilter = "all" | "assigned" | "unassigned"

interface MediaItem {
  id: string
  name: string
  url: string
  size_kb: number
  assigned_to: string | null
  color: string
  uploaded_at: string
}

const PALETTE = [
  "from-rose-300 to-pink-400",
  "from-orange-300 to-amber-400",
  "from-emerald-300 to-teal-400",
  "from-blue-300 to-cyan-400",
  "from-violet-300 to-purple-400",
  "from-indigo-300 to-blue-400",
  "from-lime-300 to-green-400",
  "from-red-300 to-rose-400",
]

const MOCK_MEDIA: MediaItem[] = [
  { id: "m1", name: "galaxy-a15-front.jpg",   url: "#", size_kb: 248, assigned_to: "Samsung Galaxy A15",      color: PALETTE[0], uploaded_at: "May 20" },
  { id: "m2", name: "galaxy-a15-back.jpg",    url: "#", size_kb: 312, assigned_to: "Samsung Galaxy A15",      color: PALETTE[1], uploaded_at: "May 20" },
  { id: "m3", name: "earbuds-pro-x.jpg",      url: "#", size_kb: 185, assigned_to: "Wireless Earbuds Pro X", color: PALETTE[2], uploaded_at: "May 19" },
  { id: "m4", name: "charger-65w.jpg",        url: "#", size_kb: 92,  assigned_to: "USB-C Charger 65W",      color: PALETTE[3], uploaded_at: "May 18" },
  { id: "m5", name: "promo-banner-may.png",   url: "#", size_kb: 756, assigned_to: null,                     color: PALETTE[4], uploaded_at: "May 15" },
  { id: "m6", name: "redmi-note-hero.jpg",    url: "#", size_kb: 420, assigned_to: "Xiaomi Redmi Note 13",   color: PALETTE[5], uploaded_at: "May 14" },
  { id: "m7", name: "unassigned-image.jpg",   url: "#", size_kb: 134, assigned_to: null,                     color: PALETTE[6], uploaded_at: "May 13" },
  { id: "m8", name: "phone-case-leather.jpg", url: "#", size_kb: 201, assigned_to: "Phone Case Premium",     color: PALETTE[7], uploaded_at: "May 12" },
]

const PRODUCTS = [
  "Samsung Galaxy A15", "Xiaomi Redmi Note 13", "USB-C Charger 65W",
  "Wireless Earbuds Pro X", "Phone Case Premium", "Laptop Stand Aluminum",
]

export function MediaManagerSection() {
  const [media, setMedia] = useState<MediaItem[]>(MOCK_MEDIA)
  const [filter, setFilter] = useState<MediaFilter>("all")
  const [search, setSearch] = useState("")
  const [assignTarget, setAssignTarget] = useState<MediaItem | null>(null)
  const [assignProduct, setAssignProduct] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const filtered = media.filter(m => {
    const matchFilter =
      filter === "all" ||
      (filter === "assigned" && m.assigned_to) ||
      (filter === "unassigned" && !m.assigned_to)
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      (m.assigned_to ?? "").toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const handleAssign = () => {
    if (!assignTarget || !assignProduct) return
    setMedia(prev => prev.map(m =>
      m.id === assignTarget.id ? { ...m, assigned_to: assignProduct } : m
    ))
    setAssignTarget(null)
    setAssignProduct("")
  }

  const handleDelete = (id: string) => {
    setMedia(prev => prev.filter(m => m.id !== id))
    setDeleteTarget(null)
  }

  const stats = {
    total:      media.length,
    assigned:   media.filter(m => m.assigned_to).length,
    unassigned: media.filter(m => !m.assigned_to).length,
    sizeKb:     media.reduce((sum, m) => sum + m.size_kb, 0),
  }

  return (
    <div className="space-y-5">
      {/* ── Stats bar ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Files",    value: stats.total,                   color: "text-slate-700",   bg: "bg-slate-50 border-slate-200" },
          { label: "Assigned",       value: stats.assigned,                color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
          { label: "Unassigned",     value: stats.unassigned,              color: "text-amber-700",   bg: "bg-amber-50 border-amber-200" },
          { label: "Storage Used",   value: `${(stats.sizeKb / 1024).toFixed(1)} MB`, color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
        ].map(({ label, value, color, bg }) => (
          <Card key={label} className={`border ${bg}`}>
            <CardContent className="pt-3 pb-3 flex items-center gap-3">
              <HardDrive className={`h-5 w-5 ${color} shrink-0`} />
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-xl font-bold ${color}`}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Upload Zone ── */}
      <div className="border-2 border-dashed border-indigo-200 rounded-2xl bg-gradient-to-br from-indigo-50/60 to-violet-50/60 p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-indigo-400 hover:from-indigo-50 hover:to-violet-50 transition-all group">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
          <Upload className="h-6 w-6 text-white" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-indigo-700">Drop files here or click to upload</p>
          <p className="text-xs text-indigo-400 mt-0.5">PNG, JPG, WebP · Max 5 MB per file</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow">
            <Upload className="h-3.5 w-3.5 mr-1.5" /> Choose Files
          </Button>
          <Button size="sm" variant="outline" className="border-indigo-200 text-indigo-600 hover:bg-indigo-50">
            Bulk Upload
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <ImageIcon className="h-4 w-4 text-indigo-500" />
            Media Library
          </CardTitle>
          <div className="flex items-center gap-2">
            {/* Filter pills */}
            <div className="flex gap-1">
              {(["all", "assigned", "unassigned"] as MediaFilter[]).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                    filter === f
                      ? "bg-indigo-500 text-white shadow"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 w-40 h-8 text-sm"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ImageIcon className="h-8 w-8 text-slate-200 mb-2" />
              <p className="text-sm text-muted-foreground">No media found.</p>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(item => (
              <div
                key={item.id}
                className="group relative rounded-xl overflow-hidden border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all"
              >
                {/* Thumbnail */}
                <div className={`h-28 bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                  <ImageIcon className="h-8 w-8 text-white/60" />
                </div>

                {/* Overlay actions */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="icon"
                    className="h-7 w-7 bg-white/90 hover:bg-white text-slate-700 border-0"
                    onClick={() => { setAssignTarget(item); setAssignProduct(item.assigned_to ?? "") }}
                    title="Assign to product"
                  >
                    <LinkIcon className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    className="h-7 w-7 bg-white/90 hover:bg-rose-50 text-rose-500 border-0"
                    onClick={() => setDeleteTarget(item.id)}
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Info */}
                <div className="p-2 bg-white">
                  <p className="text-[11px] font-medium text-slate-700 truncate">{item.name}</p>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-[10px] text-slate-400">{item.size_kb} KB · {item.uploaded_at}</span>
                    {item.assigned_to
                      ? <Badge className="text-[9px] bg-emerald-100 text-emerald-600 border-0 px-1 h-3.5 font-bold max-w-[60px] truncate">
                          {item.assigned_to.split(" ")[0]}
                        </Badge>
                      : <Badge className="text-[9px] bg-amber-100 text-amber-600 border-0 px-1 h-3.5 font-bold">free</Badge>
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Assign Dialog ── */}
      {assignTarget && (
        <Dialog open={!!assignTarget} onOpenChange={o => { if (!o) setAssignTarget(null) }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <LinkIcon className="h-4 w-4 text-indigo-500" /> Assign to Product
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className={`h-20 rounded-xl bg-gradient-to-br ${assignTarget.color} flex items-center justify-center`}>
                <ImageIcon className="h-8 w-8 text-white/60" />
              </div>
              <p className="text-xs text-muted-foreground font-mono">{assignTarget.name}</p>
              <div>
                <Select value={assignProduct} onValueChange={setAssignProduct}>
                  <SelectTrigger><SelectValue placeholder="Select a product…" /></SelectTrigger>
                  <SelectContent>
                    {PRODUCTS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button
                onClick={handleAssign}
                disabled={!assignProduct}
                className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0"
              >
                Assign
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Delete Confirm ── */}
      {deleteTarget && (
        <Dialog open={!!deleteTarget} onOpenChange={o => { if (!o) setDeleteTarget(null) }}>
          <DialogContent className="max-w-xs">
            <DialogHeader><DialogTitle>Delete Image?</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">This image will be permanently removed. This cannot be undone.</p>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button variant="destructive" onClick={() => handleDelete(deleteTarget)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
