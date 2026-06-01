"use client"

import { useEffect, useMemo, useState } from "react"
import type { ElementType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  ShoppingCart, Search, Clock, CheckCircle, Truck, Package,
  XCircle, ChevronRight, Loader2,
} from "lucide-react"
import { fetchMyOrders, fetchMyDeliveries } from "../storefront-actions"

const STATUS_STYLE: Record<string, string> = {
  pending:    "bg-amber-100 text-amber-700",
  confirmed:  "bg-blue-100 text-blue-700",
  processing: "bg-blue-100 text-blue-700",
  shipped:    "bg-violet-100 text-violet-700",
  out_for_delivery: "bg-violet-100 text-violet-700",
  in_transit: "bg-violet-100 text-violet-700",
  delivered:  "bg-emerald-100 text-emerald-700",
  cancelled:  "bg-red-100 text-red-600",
  returned:   "bg-rose-100 text-rose-700",
}
const STATUS_ICON: Record<string, ElementType> = {
  pending: Clock, confirmed: CheckCircle, processing: CheckCircle,
  shipped: Truck, in_transit: Truck, out_for_delivery: Truck,
  delivered: Package, cancelled: XCircle, returned: XCircle,
}

type Ord = { uuid: string; status: string; grand_total: number; currency: string; created_at: string; user_uuid: string }
type ItemRow = {
  uuid: string; order_uuid: string; quantity: number; unit_price: number; line_total: number
  snapshot_name: string; snapshot_thumbnail_url: string | null; created_at: string
  orders: Ord | Ord[] | null
}
type Delivery = {
  uuid: string; order_uuid: string; status: string; tracking_number: string | null
  recipient_name: string | null; fee: number; created_at: string
}
type GroupedOrder = {
  order: Ord
  myTotal: number
  items: ItemRow[]
  delivery: Delivery | null
}

const fmt = (n: number) => `₮${n.toLocaleString()}`

export function StorefrontOrdersSection() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<ItemRow[]>([])
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selected, setSelected] = useState<GroupedOrder | null>(null)

  useEffect(() => {
    (async () => {
      setLoading(true)
      try {
        const [o, d] = await Promise.all([fetchMyOrders(), fetchMyDeliveries()])
        setItems(o as ItemRow[])
        setDeliveries(d as Delivery[])
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const grouped = useMemo<GroupedOrder[]>(() => {
    const deliveryByOrder = new Map(deliveries.map(d => [d.order_uuid, d]))
    const map = new Map<string, GroupedOrder>()
    for (const it of items) {
      const ord = Array.isArray(it.orders) ? it.orders[0] : it.orders
      if (!ord) continue
      if (!map.has(ord.uuid)) {
        map.set(ord.uuid, { order: ord, myTotal: 0, items: [], delivery: deliveryByOrder.get(ord.uuid) ?? null })
      }
      const g = map.get(ord.uuid)!
      g.items.push(it)
      g.myTotal += Number(it.line_total || 0)
    }
    return Array.from(map.values()).sort((a, b) => +new Date(b.order.created_at) - +new Date(a.order.created_at))
  }, [items, deliveries])

  const filtered = grouped.filter(g =>
    (statusFilter === "all" || g.order.status === statusFilter) &&
    (g.order.uuid.toLowerCase().includes(search.toLowerCase()))
  )

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: grouped.length, pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 }
    for (const g of grouped) c[g.order.status] = (c[g.order.status] ?? 0) + 1
    return c
  }, [grouped])

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-400"><Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading orders…</div>
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {(["pending","confirmed","shipped","delivered","cancelled"]).map(s => {
          const Icon = STATUS_ICON[s] ?? Clock
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
              className={`flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all text-left ${
                statusFilter === s ? "border-indigo-400 bg-indigo-50 shadow-md" : "border-slate-100 bg-white hover:border-indigo-200 hover:bg-indigo-50/40"
              }`}
            >
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${STATUS_STYLE[s]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-700 leading-tight">{counts[s] ?? 0}</p>
                <p className="text-[10px] text-slate-500 capitalize">{s}</p>
              </div>
            </button>
          )
        })}
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <ShoppingCart className="h-4 w-4 text-indigo-500" /> Orders
            {statusFilter !== "all" && <Badge className="bg-indigo-100 text-indigo-700 border-0 text-xs capitalize">{statusFilter}</Badge>}
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search order id…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 w-48 h-8 text-sm" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
                  <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>My Items</TableHead>
                <TableHead className="text-right">My Revenue</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead className="text-right">Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground h-24">No orders found.</TableCell></TableRow>
              )}
              {filtered.map(g => {
                const Icon = STATUS_ICON[g.order.status] ?? Clock
                return (
                  <TableRow key={g.order.uuid} className="cursor-pointer hover:bg-indigo-50/30" onClick={() => setSelected(g)}>
                    <TableCell>
                      <p className="text-sm font-semibold text-slate-700">#{g.order.uuid.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{new Date(g.order.created_at).toLocaleDateString()}</p>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{g.items.length} item{g.items.length > 1 ? "s" : ""}</TableCell>
                    <TableCell className="text-right text-sm font-bold text-slate-700">{fmt(g.myTotal)}</TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold flex items-center gap-1 w-fit ${STATUS_STYLE[g.order.status] ?? "bg-slate-100 text-slate-600"}`}>
                        <Icon className="h-3 w-3" />{g.order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {g.delivery
                        ? <Badge className={`text-[11px] border-0 font-medium ${STATUS_STYLE[g.delivery.status] ?? "bg-slate-100 text-slate-600"}`}>{g.delivery.status}</Badge>
                        : <span className="text-xs text-slate-400">—</span>}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); setSelected(g) }}>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selected && (
        <Dialog open={!!selected} onOpenChange={o => { if (!o) setSelected(null) }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-indigo-500" />
                #{selected.order.uuid.slice(0, 8).toUpperCase()}
                <Badge className={`ml-1 text-[11px] border-0 font-semibold ${STATUS_STYLE[selected.order.status] ?? "bg-slate-100"}`}>
                  {selected.order.status}
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Order Date</p>
                  <p className="text-slate-700">{new Date(selected.order.created_at).toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Central Delivery</p>
                  {selected.delivery ? (
                    <>
                      <Badge className={`text-[11px] border-0 font-medium ${STATUS_STYLE[selected.delivery.status] ?? "bg-slate-100"}`}>{selected.delivery.status}</Badge>
                      {selected.delivery.tracking_number && <p className="text-xs text-slate-500 mt-1 font-mono">{selected.delivery.tracking_number}</p>}
                    </>
                  ) : <p className="text-xs text-slate-400">Not yet dispatched by platform</p>}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">My Items in this order</p>
                <div className="space-y-2">
                  {selected.items.map(item => (
                    <div key={item.uuid} className="flex items-center justify-between py-2.5 px-3 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center overflow-hidden">
                          {item.snapshot_thumbnail_url
                            ? <img src={item.snapshot_thumbnail_url} alt="" className="h-full w-full object-cover" />
                            : <Package className="h-3.5 w-3.5 text-indigo-400" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">{item.snapshot_name}</p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity} × {fmt(Number(item.unit_price))}</p>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-700">{fmt(Number(item.line_total))}</p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 border-t mt-3">
                  <span className="text-sm font-semibold text-slate-600">My revenue</span>
                  <span className="text-base font-bold text-indigo-600">{fmt(selected.myTotal)}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Fulfillment & delivery for this order are handled centrally by the platform. Status updates appear here automatically.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
