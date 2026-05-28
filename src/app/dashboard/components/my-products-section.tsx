"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import { Package, Plus, Search, Eye, EyeOff, Trash2, Pencil } from "lucide-react"

type ProductStatus = "draft" | "pending_review" | "published" | "archived"

interface Product {
  id: string
  name: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  sku: string
}

const MOCK_PRODUCTS: Product[] = [
  { id: "p1", name: "Samsung Galaxy A15 128GB",   category: "Smartphones",    price: 890000,  stock: 12, status: "published",     sku: "SAM-A15-128" },
  { id: "p2", name: "Xiaomi Redmi Note 13 Pro",   category: "Smartphones",    price: 1250000, stock: 0,  status: "published",     sku: "XIA-RN13P" },
  { id: "p3", name: "USB-C Fast Charger 65W",     category: "Accessories",    price: 45000,   stock: 48, status: "published",     sku: "USB-C-65W" },
  { id: "p4", name: "Wireless Earbuds Pro X",     category: "Audio",          price: 180000,  stock: 7,  status: "published",     sku: "WEP-X-BLK" },
  { id: "p5", name: "Phone Case Premium Leather", category: "Accessories",    price: 35000,   stock: 30, status: "draft",         sku: "PHC-LEATH" },
  { id: "p6", name: "Laptop Stand Aluminum",      category: "Desk Acc.",      price: 75000,   stock: 15, status: "pending_review",sku: "LS-ALU-SLV" },
  { id: "p7", name: "Old Model Phone Cover (S9)", category: "Accessories",    price: 15000,   stock: 100,status: "archived",      sku: "OLD-S9-CVR" },
]

const STATUS_STYLES: Record<ProductStatus, string> = {
  draft:          "bg-slate-100 text-slate-600",
  pending_review: "bg-amber-100 text-amber-700",
  published:      "bg-emerald-100 text-emerald-700",
  archived:       "bg-gray-100 text-gray-500",
}
const STATUS_LABELS: Record<ProductStatus, string> = {
  draft:          "Draft",
  pending_review: "Pending Review",
  published:      "Published",
  archived:       "Archived",
}

const STATUS_KEYS: Array<ProductStatus | "all"> = ["all", "published", "draft", "pending_review", "archived"]
const STATUS_PILL: Record<string, string> = {
  all:            "bg-slate-100 text-slate-700",
  published:      "bg-emerald-100 text-emerald-700",
  draft:          "bg-slate-100 text-slate-600",
  pending_review: "bg-amber-100 text-amber-700",
  archived:       "bg-gray-100 text-gray-500",
}

export function MyProductsSection() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">("all")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newCategory, setNewCategory] = useState("")
  const [newPrice, setNewPrice] = useState("")
  const [newStock, setNewStock] = useState("")

  const filtered = products.filter(p =>
    (statusFilter === "all" || p.status === statusFilter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
     p.sku.toLowerCase().includes(search.toLowerCase()) ||
     p.category.toLowerCase().includes(search.toLowerCase()))
  )

  const counts: Record<string, number> = {
    all:            products.length,
    published:      products.filter(p => p.status === "published").length,
    draft:          products.filter(p => p.status === "draft").length,
    pending_review: products.filter(p => p.status === "pending_review").length,
    archived:       products.filter(p => p.status === "archived").length,
  }

  const togglePublish = (id: string) =>
    setProducts(prev => prev.map(p =>
      p.id === id ? { ...p, status: p.status === "published" ? "draft" : "published" } : p
    ))

  const toggleSelect = (id: string) =>
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const bulkPublish = () => {
    setProducts(prev => prev.map(p =>
      selected.has(p.id) && p.status === "draft" ? { ...p, status: "published" } : p
    ))
    setSelected(new Set())
  }

  const bulkUnpublish = () => {
    setProducts(prev => prev.map(p =>
      selected.has(p.id) && p.status === "published" ? { ...p, status: "draft" } : p
    ))
    setSelected(new Set())
  }

  const handleCreate = () => {
    if (!newName || !newCategory || !newPrice) return
    const newProduct: Product = {
      id: `p${Date.now()}`,
      name: newName,
      category: newCategory,
      price: parseInt(newPrice),
      stock: parseInt(newStock) || 0,
      status: "draft",
      sku: newName.toUpperCase().replace(/\s+/g, "-").slice(0, 14),
    }
    setProducts(prev => [newProduct, ...prev])
    setCreateOpen(false)
    setNewName(""); setNewCategory(""); setNewPrice(""); setNewStock("")
  }

  return (
    <div className="space-y-4">
      {/* ── Status filter pills ── */}
      <div className="flex flex-wrap gap-2">
        {STATUS_KEYS.map(key => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${STATUS_PILL[key]} ${
              statusFilter === key ? "ring-2 ring-offset-1 ring-current opacity-100" : "opacity-60 hover:opacity-90"
            }`}
          >
            {STATUS_LABELS[key as ProductStatus] ?? "All"}
            <span className="font-bold">{counts[key]}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <Package className="h-4 w-4 text-indigo-500" />
            Products
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {selected.size > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">{selected.size} selected</span>
                <Button size="sm" variant="outline" className="h-7 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50" onClick={bulkPublish}>
                  Publish
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs text-slate-600 border-slate-200 hover:bg-slate-50" onClick={bulkUnpublish}>
                  Unpublish
                </Button>
              </div>
            )}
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
                <TableHead className="w-8">
                  <input
                    type="checkbox"
                    className="rounded"
                    onChange={e => setSelected(e.target.checked ? new Set(filtered.map(p => p.id)) : new Set())}
                  />
                </TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {filtered.map(p => (
                <TableRow key={p.id} className={selected.has(p.id) ? "bg-indigo-50/60" : ""}>
                  <TableCell>
                    <input
                      type="checkbox"
                      className="rounded"
                      checked={selected.has(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
                        <Package className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight text-slate-800">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{p.sku}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.category}</TableCell>
                  <TableCell className="text-right text-sm font-semibold text-slate-700">
                    ₮{p.price.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`text-sm font-bold ${
                      p.stock === 0 ? "text-rose-600" : p.stock <= 5 ? "text-amber-600" : "text-slate-700"
                    }`}>
                      {p.stock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[11px] border-0 font-semibold px-2 ${STATUS_STYLES[p.status]}`}>
                      {STATUS_LABELS[p.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => togglePublish(p.id)}
                        disabled={p.status === "archived" || p.status === "pending_review"}
                        title={p.status === "published" ? "Unpublish" : "Publish"}
                      >
                        {p.status === "published"
                          ? <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          : <Eye className="h-3.5 w-3.5 text-emerald-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Pencil className="h-3.5 w-3.5 text-slate-400" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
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

      {/* ── Create Dialog ── */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-4 w-4 text-indigo-500" /> Add New Product
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">Product Name *</Label>
              <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. iPhone 15 Pro Max 256GB" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Category *</Label>
                <Input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Smartphones" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Price (₮) *</Label>
                <Input type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Initial Stock</Label>
              <Input type="number" value={newStock} onChange={e => setNewStock(e.target.value)} placeholder="0" />
            </div>
            <p className="text-xs text-muted-foreground bg-slate-50 rounded-lg p-2.5">
              Product will be saved as <strong>Draft</strong>. You can publish it after filling in full details and specs.
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={handleCreate}
              disabled={!newName || !newCategory || !newPrice}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600"
            >
              Create as Draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
