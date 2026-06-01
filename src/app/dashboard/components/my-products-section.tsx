"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import { Package, Plus, Search, Eye, EyeOff, Trash2, Loader2, AlertCircle } from "lucide-react"
import {
  fetchMyListings, createListing, setListingStatus, deleteListing,
  fetchCategoryTree, fetchMyGrants,
  type MyListing, type PimGrant,
} from "../storefront-actions"

type StatusFilter = "all" | "active" | "draft" | "out_of_stock" | "archived"

const STATUS_STYLES: Record<string, string> = {
  active:       "bg-emerald-100 text-emerald-700",
  draft:        "bg-slate-100 text-slate-600",
  out_of_stock: "bg-rose-100 text-rose-700",
  archived:     "bg-gray-100 text-gray-500",
  suspended:    "bg-amber-100 text-amber-700",
}
const STATUS_LABELS: Record<string, string> = {
  active: "Active", draft: "Draft", out_of_stock: "Out of stock", archived: "Archived", suspended: "Suspended",
}

type Cat = {
  uuid: string; cat_name: string | null; path_string: string | null
  level: number | null; is_platform: boolean
}

const fmt = (n: number, c = "MNT") => `${c === "MNT" ? "₮" : ""}${n.toLocaleString()}`

export function MyProductsSection() {
  const [listings, setListings] = useState<MyListing[]>([])
  const [cats, setCats] = useState<Cat[]>([])
  const [grants, setGrants] = useState<PimGrant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [createOpen, setCreateOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  // create form
  const [fName, setFName] = useState("")
  const [fCategory, setFCategory] = useState("")
  const [fPrice, setFPrice] = useState("")
  const [fDiscount, setFDiscount] = useState("")
  const [fStock, setFStock] = useState("")
  const [fCondition, setFCondition] = useState("new")
  const [fDescription, setFDescription] = useState("")
  const [formErr, setFormErr] = useState<string | null>(null)

  const canCreate = grants.some(g => g.can_create_products)

  async function reload() {
    setLoading(true); setError(null)
    try {
      const [l, c, g] = await Promise.all([fetchMyListings(), fetchCategoryTree(), fetchMyGrants()])
      setListings(l)
      setCats(c as Cat[])
      setGrants(g)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { reload() }, [])

  const filtered = useMemo(() => listings.filter(p =>
    (statusFilter === "all" || p.status === statusFilter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.category_path_string ?? "").toLowerCase().includes(search.toLowerCase()))
  ), [listings, statusFilter, search])

  const counts = useMemo(() => ({
    all: listings.length,
    active: listings.filter(p => p.status === "active").length,
    draft: listings.filter(p => p.status === "draft").length,
    out_of_stock: listings.filter(p => p.status === "out_of_stock" || p.stock_quantity === 0).length,
    archived: listings.filter(p => p.status === "archived").length,
  }), [listings])

  const togglePublish = (l: MyListing) =>
    startTransition(async () => {
      await setListingStatus(l.listing_uuid, l.status === "active" ? "draft" : "active")
      await reload()
    })

  const remove = (l: MyListing) =>
    startTransition(async () => {
      await deleteListing(l.listing_uuid)
      await reload()
    })

  const submitCreate = () => {
    setFormErr(null)
    if (!fName || !fCategory || !fPrice) { setFormErr("Name, category and price are required."); return }
    const fd = new FormData()
    fd.set("name", fName)
    fd.set("category_uuid", fCategory)
    fd.set("price", fPrice)
    if (fDiscount) fd.set("discount_price", fDiscount)
    fd.set("stock_quantity", fStock || "0")
    fd.set("condition", fCondition)
    if (fDescription) fd.set("description", fDescription)
    startTransition(async () => {
      try {
        await createListing(fd)
        setCreateOpen(false)
        setFName(""); setFCategory(""); setFPrice(""); setFDiscount(""); setFStock(""); setFCondition("new"); setFDescription("")
        await reload()
      } catch (e) {
        setFormErr(e instanceof Error ? e.message : "Failed to create product")
      }
    })
  }

  const STATUS_KEYS: StatusFilter[] = ["all", "active", "draft", "out_of_stock", "archived"]

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {!loading && !canCreate && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Your storefront has not been granted catalogue create permission yet. Ask the platform admin to enable a PIM grant.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUS_KEYS.map(key => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${STATUS_STYLES[key] ?? "bg-slate-100 text-slate-700"} ${
              statusFilter === key ? "ring-2 ring-offset-1 ring-current opacity-100" : "opacity-60 hover:opacity-90"
            }`}
          >
            {STATUS_LABELS[key] ?? "All"}
            <span className="font-bold">{counts[key as keyof typeof counts]}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <Package className="h-4 w-4 text-indigo-500" /> My Listings
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search products…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 w-48 h-8 text-sm"
              />
            </div>
            <Button
              size="sm"
              disabled={!canCreate}
              onClick={() => setCreateOpen(true)}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md shadow-indigo-200"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Product
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead className="text-center">Sold</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    <Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading…
                  </TableCell>
                </TableRow>
              )}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {!loading && filtered.map(p => (
                <TableRow key={p.listing_uuid}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {p.thumbnail_url
                          ? <img src={p.thumbnail_url} alt="" className="h-full w-full object-cover" />
                          : <Package className="h-3.5 w-3.5 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight text-slate-800">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{p.sku ?? "—"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.category_path_string ?? "—"}</TableCell>
                  <TableCell className="text-right text-sm font-semibold text-slate-700">
                    {p.discount_price != null
                      ? <span><span className="line-through text-slate-400 mr-1 text-xs">{fmt(p.price, p.currency)}</span>{fmt(p.discount_price, p.currency)}</span>
                      : fmt(p.price, p.currency)}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`text-sm font-bold ${p.stock_quantity === 0 ? "text-rose-600" : p.stock_quantity <= 5 ? "text-amber-600" : "text-slate-700"}`}>
                      {p.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{p.sold_count}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge className={`text-[11px] border-0 font-semibold px-2 w-fit ${STATUS_STYLES[p.status]}`}>
                        {STATUS_LABELS[p.status] ?? p.status}
                      </Badge>
                      {p.moderation_status === "pending" && (
                        <span className="text-[10px] text-amber-600">Pending review</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => togglePublish(p)} disabled={pending}
                        title={p.status === "active" ? "Unpublish" : "Publish"}
                      >
                        {p.status === "active"
                          ? <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          : <Eye className="h-3.5 w-3.5 text-emerald-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(p)} disabled={pending} title="Delete">
                        <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-4 w-4 text-indigo-500" /> Add New Product
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {formErr && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="h-3.5 w-3.5" /> {formErr}
              </div>
            )}
            <div>
              <Label className="text-xs text-muted-foreground">Product Name *</Label>
              <Input value={fName} onChange={e => setFName(e.target.value)} placeholder="e.g. iPhone 15 Pro Max 256GB" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Category *</Label>
              <Select value={fCategory} onValueChange={setFCategory}>
                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {cats.filter(c => (c.level ?? 0) >= 2).map(c => (
                    <SelectItem key={c.uuid} value={c.uuid}>
                      {c.path_string ?? c.cat_name}{!c.is_platform ? " (own)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Price (₮) *</Label>
                <Input type="number" value={fPrice} onChange={e => setFPrice(e.target.value)} placeholder="0" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Discount price</Label>
                <Input type="number" value={fDiscount} onChange={e => setFDiscount(e.target.value)} placeholder="optional" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Stock</Label>
                <Input type="number" value={fStock} onChange={e => setFStock(e.target.value)} placeholder="0" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Condition</Label>
                <Select value={fCondition} onValueChange={setFCondition}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="used">Used</SelectItem>
                    <SelectItem value="refurbished">Refurbished</SelectItem>
                    <SelectItem value="open_box">Open box</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Description</Label>
              <Textarea value={fDescription} onChange={e => setFDescription(e.target.value)} placeholder="Your own product description…" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>Cancel</Button>
            </DialogClose>
            <Button
              onClick={submitCreate}
              disabled={pending || !fName || !fCategory || !fPrice}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
