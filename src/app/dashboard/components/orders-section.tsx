"use client"

import { useState } from "react"
import type { ElementType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ShoppingCart, Search, Clock, CheckCircle, Truck, Package,
  XCircle, ChevronRight, FileText, MessageSquare,
} from "lucide-react"

type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"

interface OrderItem { name: string; qty: number; price: number }

interface Order {
  id: string
  customer: string
  phone: string
  amount: number
  items: OrderItem[]
  status: OrderStatus
  address: string
  created_at: string
  notes: string | null
}

const MOCK_ORDERS: Order[] = [
  { id: "#ORD-4821", customer: "Munkh-Erdene B.", phone: "+976 9911 2233", amount: 89000,  items: [{ name: "USB-C Charger 65W", qty: 2, price: 45000 }], status: "pending",   address: "Ulaanbaatar, Sukhbaatar, 4th khoroo", created_at: "May 22, 2025 10:44", notes: null },
  { id: "#ORD-4820", customer: "Bayaraa D.",      phone: "+976 9922 3344", amount: 1250000,items: [{ name: "Xiaomi Redmi Note 13", qty: 1, price: 1250000 }], status: "confirmed", address: "Ulaanbaatar, Khan-Uul, 11th khoroo",  created_at: "May 22, 2025 09:10", notes: "Please call before delivery" },
  { id: "#ORD-4819", customer: "Solongo T.",       phone: "+976 9933 4455", amount: 180000, items: [{ name: "Wireless Earbuds Pro X", qty: 1, price: 180000 }], status: "shipped",   address: "Ulaanbaatar, Bayanzurkh, 8th khoroo", created_at: "May 21, 2025 15:30", notes: null },
  { id: "#ORD-4818", customer: "Enkhjargal S.",    phone: "+976 9944 5566", amount: 890000, items: [{ name: "Samsung Galaxy A15", qty: 1, price: 890000 }], status: "delivered", address: "Ulaanbaatar, Songinokhairkhan",       created_at: "May 20, 2025 12:00", notes: null },
  { id: "#ORD-4817", customer: "Tsenguun G.",      phone: "+976 9955 6677", amount: 135000, items: [{ name: "USB-C Charger 65W", qty: 3, price: 45000 }], status: "delivered", address: "Ulaanbaatar, Chingeltei, 2nd khoroo", created_at: "May 20, 2025 10:15", notes: null },
  { id: "#ORD-4816", customer: "Gantulga B.",      phone: "+976 9966 7788", amount: 45000,  items: [{ name: "Phone Case", qty: 1, price: 35000 }, { name: "Charging Cable", qty: 1, price: 10000 }], status: "cancelled", address: "Ulaanbaatar, Bayangol, 3rd khoroo", created_at: "May 19, 2025 08:22", notes: "Customer changed mind" },
]

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending:   "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-violet-100 text-violet-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600",
}

const STATUS_ICON: Record<OrderStatus, ElementType> = {
  pending:   Clock,
  confirmed: CheckCircle,
  shipped:   Truck,
  delivered: Package,
  cancelled: XCircle,
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending:   ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped:   ["delivered"],
  delivered: [],
  cancelled: [],
}

const TRANSITION_COLORS: Record<OrderStatus, string> = {
  confirmed: "bg-blue-500 hover:bg-blue-600 text-white",
  shipped:   "bg-violet-500 hover:bg-violet-600 text-white",
  delivered: "bg-emerald-500 hover:bg-emerald-600 text-white",
  cancelled: "border border-red-200 text-red-600 hover:bg-red-50",
  pending:   "",
}

const AUDIT_LOG = [
  { action: "Order placed",   by: "Customer",         time: "May 22, 10:44" },
  { action: "Status → confirmed", by: "Tech Bazaar",  time: "May 22, 11:02" },
]

export function StorefrontOrdersSection() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all")
  const [selected, setSelected] = useState<Order | null>(null)
  const [noteText, setNoteText] = useState("")

  const filtered = orders.filter(o =>
    (statusFilter === "all" || o.status === statusFilter) &&
    (o.id.toLowerCase().includes(search.toLowerCase()) ||
     o.customer.toLowerCase().includes(search.toLowerCase()))
  )

  const counts: Record<string, number> = {
    all:       orders.length,
    pending:   orders.filter(o => o.status === "pending").length,
    confirmed: orders.filter(o => o.status === "confirmed").length,
    shipped:   orders.filter(o => o.status === "shipped").length,
    delivered: orders.filter(o => o.status === "delivered").length,
    cancelled: orders.filter(o => o.status === "cancelled").length,
  }

  const transition = (id: string, next: OrderStatus) =>
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: next } : o))

  const addNote = (id: string) => {
    if (!noteText.trim()) return
    setOrders(prev => prev.map(o => o.id === id ? { ...o, notes: noteText } : o))
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, notes: noteText } : prev)
    setNoteText("")
  }

  return (
    <div className="space-y-5">
      {/* ── KPI Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {(["pending","confirmed","shipped","delivered","cancelled"] as OrderStatus[]).map(s => {
          const Icon = STATUS_ICON[s]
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
                <p className="text-lg font-bold text-slate-700 leading-tight">{counts[s]}</p>
                <p className="text-[10px] text-slate-500 capitalize">{s}</p>
              </div>
            </button>
          )
        })}
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <ShoppingCart className="h-4 w-4 text-indigo-500" />
            Orders
            {statusFilter !== "all" && (
              <Badge className="bg-indigo-100 text-indigo-700 border-0 text-xs capitalize">{statusFilter}</Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search orders…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 w-48 h-8 text-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v as OrderStatus | "all")}>
              <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {(["pending","confirmed","shipped","delivered","cancelled"] as OrderStatus[]).map(s => (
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
                <TableHead>Customer</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground h-24">No orders found.</TableCell>
                </TableRow>
              )}
              {filtered.map(order => {
                const Icon = STATUS_ICON[order.status]
                return (
                  <TableRow key={order.id} className="cursor-pointer hover:bg-indigo-50/30" onClick={() => setSelected(order)}>
                    <TableCell>
                      <p className="text-sm font-semibold text-slate-700">{order.id}</p>
                      <p className="text-xs text-muted-foreground">{order.items.length} item{order.items.length > 1 ? "s" : ""}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium text-slate-700">{order.customer}</p>
                      <p className="text-xs text-muted-foreground">{order.phone}</p>
                    </TableCell>
                    <TableCell className="text-right text-sm font-bold text-slate-700">
                      ₮{order.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold flex items-center gap-1 w-fit ${STATUS_STYLE[order.status]}`}>
                        <Icon className="h-3 w-3" />
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{order.created_at.split(",")[0]}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); setSelected(order) }}>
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

      {/* ── Order Detail Dialog ── */}
      {selected && (
        <Dialog open={!!selected} onOpenChange={o => { if (!o) setSelected(null) }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-indigo-500" />
                {selected.id}
                <Badge className={`ml-1 text-[11px] border-0 font-semibold ${STATUS_STYLE[selected.status]}`}>
                  {selected.status}
                </Badge>
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="details">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="log">Audit Log</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 pt-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</p>
                    <p className="font-semibold text-slate-700">{selected.customer}</p>
                    <p className="text-slate-500">{selected.phone}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Delivery Address</p>
                    <p className="text-slate-700">{selected.address}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Order Items</p>
                  <div className="space-y-2">
                    {selected.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-2.5 px-3 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                            <Package className="h-3.5 w-3.5 text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700">{item.name}</p>
                            <p className="text-xs text-slate-500">Qty: {item.qty}</p>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-slate-700">₮{(item.price * item.qty).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t mt-3">
                    <span className="text-sm font-semibold text-slate-600">Total</span>
                    <span className="text-base font-bold text-indigo-600">₮{selected.amount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Status transitions */}
                {TRANSITIONS[selected.status].length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Move to</p>
                    <div className="flex gap-2 flex-wrap">
                      {TRANSITIONS[selected.status].map(next => (
                        <Button
                          key={next}
                          size="sm"
                          className={`capitalize ${TRANSITION_COLORS[next]}`}
                          variant={next === "cancelled" ? "outline" : "default"}
                          onClick={() => {
                            transition(selected.id, next)
                            setSelected(prev => prev ? { ...prev, status: next } : prev)
                          }}
                        >
                          {next}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notes" className="pt-3 space-y-3">
                {selected.notes && (
                  <div className="bg-indigo-50 rounded-xl p-3 flex gap-2.5">
                    <MessageSquare className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-slate-700">{selected.notes}</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Add Delivery Note</Label>
                  <Textarea
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    placeholder="e.g. Call before delivery, leave at reception…"
                    rows={3}
                  />
                  <Button
                    size="sm"
                    onClick={() => addNote(selected.id)}
                    disabled={!noteText.trim()}
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0"
                  >
                    Save Note
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="log" className="pt-3">
                <div className="space-y-2">
                  {AUDIT_LOG.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-2.5 border-b last:border-0">
                      <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                        <FileText className="h-3 w-3 text-indigo-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{entry.action}</p>
                        <p className="text-xs text-slate-500">{entry.by} · {entry.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
