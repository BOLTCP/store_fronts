"use client"

import { useEffect, useMemo, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  TrendingUp, ShoppingCart, Package, DollarSign,
  AlertTriangle, Crown, ArrowUpRight, Loader2, Edit2,
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  fetchStorefrontStats, fetchMyOrders, fetchMyListings, getCurrentStorefront,
  fetchMyListingById, type MyListing,
} from "../storefront-actions"
import { ProductEditDialog } from "./my-products-section"

const STATUS_STYLE: Record<string, string> = {
  pending:   "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing:"bg-blue-100 text-blue-700",
  shipped:   "bg-violet-100 text-violet-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600",
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const fmtM = (n: number) => n >= 1_000_000 ? `₮${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `₮${(n / 1000).toFixed(1)}K` : `₮${n}`
const relTime = (d: string) => {
  const diff = Date.now() - new Date(d).getTime()
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  return `${Math.floor(diff / 86_400_000)}d ago`
}

// order_items rows joined with orders
type OrderItemRow = {
  uuid: string; order_uuid: string; quantity: number; line_total: number
  snapshot_thumbnail_url: string
  snapshot_name: string; created_at: string
  orders: { uuid: string; status: string; grand_total: number; currency: string; created_at: string; user_uuid: string } | { uuid: string; status: string; grand_total: number; currency: string; created_at: string; user_uuid: string }[] | null
}

export function DashboardHomeSection() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ listings: 0, active: 0, outOfStock: 0, lowStock: 0, orders: 0, revenue: 0, pendingDeliveries: 0 })
  const [items, setItems] = useState<OrderItemRow[]>([])
  const [listings, setListings] = useState<MyListing[]>([])
  const [plan, setPlan] = useState<string | null>(null)
  const [storeName, setStoreName] = useState<string>("")
  const [sfUuid, setSfUuid] = useState<string | null>(null)
  const [stockEditItem, setStockEditItem] = useState<MyListing | null>(null)
  const [stockEditOpen, setStockEditOpen] = useState(false)

  const refreshOrders = useCallback(async () => {
    const [s, o] = await Promise.all([fetchStorefrontStats(), fetchMyOrders()])
    setStats(s)
    setItems(o as OrderItemRow[])
  }, [])

  useEffect(() => {
    (async () => {
      setLoading(true)
      try {
        const [s, o, l, sf] = await Promise.all([
          fetchStorefrontStats(), fetchMyOrders(), fetchMyListings(), getCurrentStorefront(),
        ])
        setStats(s)
        setItems(o as OrderItemRow[])
        setListings(l)
        setPlan(sf?.membership_type ?? null)
        setStoreName(sf?.store_name ?? sf?.business_name ?? "Storefront")
        setSfUuid(sf?.uuid ?? null)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    if (!sfUuid) return
    const supabase = createClient()
    
    const channel = supabase
      .channel(`dashboard-orders-${sfUuid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_items' },
        () => { refreshOrders() },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        () => { refreshOrders() },
      )
      .subscribe((status) => {
        console.log('Realtime status:', status)
      })
    return () => { supabase.removeChannel(channel) }
  }, [sfUuid, refreshOrders])

  

  const weekly = useMemo(() => {
    const buckets = DAYS.map(d => ({ day: d, orders: 0 }))
    const now = Date.now()
    const weekAgo = now - 7 * 864e5
    const seen = new Set<string>()
    for (const it of items) {
      if (!it) continue
      if (seen.has(it.uuid)) continue
      seen.add(it.uuid)
      const t = new Date(it.created_at).getTime()
      if (t < weekAgo) continue
      buckets[new Date(it.created_at).getDay()].orders += 1
    }
    return buckets
  }, [items])

  const recentOrders = useMemo(() => {
    const map = new Map<string, { id: string; amount: number; status: string; created_at: string; snapshot_thumbnail_url: string }>()
    for (const it of items) {
      if (!it) continue
      const orderData = Array.isArray(it.orders) ? it.orders[0] : it.orders;
      const status = orderData?.status;
      const snapshot_thumbnail_url = it.snapshot_thumbnail_url;
      if (!map.has(it.uuid)) {
        map.set(it.uuid, { id: it.uuid, amount: 0, status: status || '', created_at: it.created_at, snapshot_thumbnail_url: snapshot_thumbnail_url || '' })
      }
      map.get(it.uuid)!.amount += Number(it.line_total || 0)
    }
    return Array.from(map.values())
      .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
      .slice(0, 5)
  }, [items])


  const lowStock = useMemo(
    () => listings.filter(l => l.stock_quantity <= 5).sort((a, b) => a.stock_quantity - b.stock_quantity).slice(0, 5),
    [listings],
  )

  const planMax = plan === "pro" ? 500 : 50

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-400"><Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading dashboard…</div>
  }

  const KPIS = [
    { label: "Total Revenue",   value: fmtM(stats.revenue), Icon: DollarSign,  from: "from-indigo-500", to: "to-violet-600" },
    { label: "Items Sold",      value: String(stats.orders), Icon: ShoppingCart, from: "from-orange-400", to: "to-rose-500" },
    { label: "Active Listings", value: String(stats.active), Icon: Package,      from: "from-emerald-400", to: "to-teal-500" },
    { label: "Pending Delivery",value: String(stats.pendingDeliveries), Icon: TrendingUp, from: "from-blue-400", to: "to-cyan-500" },
  ]

  return (
    <>
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map(({ label, value, Icon, from, to }) => (
          <Card key={label} className={`bg-gradient-to-br ${from} ${to} border-0 shadow-lg overflow-hidden`}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-white/75 font-medium">{label}</p>
                  <p className="text-2xl font-extrabold text-white mt-1 tracking-tight">{value}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <ArrowUpRight className="h-3 w-3 text-white/70" />
                    <span className="text-[11px] text-white/70 font-medium">live</span>
                  </div>
                </div>
                <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700">Weekly Order Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={weekly} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.1)", fontSize: 13 }} cursor={{ fill: "#f1f5f9" }} />
                <Bar dataKey="orders" fill="url(#barGrad)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-50 to-indigo-50 border-indigo-100">
          <CardContent className="pt-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shrink-0">
                <Crown className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 capitalize">{plan ?? "Starter"} Plan</p>
                <p className="text-[11px] text-slate-500">{storeName}</p>
              </div>
              <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-0 text-[10px] font-bold">Active</Badge>
            </div>

            <div className="space-y-3">
              {[
                { label: "Listings", used: stats.listings, max: planMax },
                { label: "Active", used: stats.active, max: stats.listings || 1 },
              ].map(({ label, used, max }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>{label}</span>
                    <span className="font-semibold">{used} / {max}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-indigo-100 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 transition-all" style={{ width: `${Math.min((used / max) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {plan !== "pro" && (
              <Button size="sm" className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md">
                Upgrade to Pro
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-700">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 overflow-y-auto">
            {recentOrders.length === 0 && <p className="text-sm text-slate-400 py-6 text-center">No orders yet.</p>}
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between py-2.5 border-b last:border-0 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors">
                <div className="flex items-center gap-3">
                 <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {order.snapshot_thumbnail_url
                        ? <img src={order.snapshot_thumbnail_url} alt="" className="h-full w-full object-cover" />
                        : <Package className="h-3.5 w-3.5 text-slate-400" />}
                    </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">#{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-700">₮{order.amount.toLocaleString()}</p>
                  <Badge className={`text-[10px] px-1.5 py-0 h-4 border-0 font-medium ${STATUS_STYLE[order.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts
              <Badge className="ml-auto bg-amber-500 text-white border-0 text-[10px] h-4 px-1.5 font-bold">{lowStock.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0 px-3">
            {lowStock.length === 0 && <p className="text-sm text-slate-400 py-6 text-center">All stock healthy.</p>}
            {lowStock.map(item => (
              <div key={item.listing_uuid} className="flex items-center gap-2.5 py-2.5 border-b border-amber-100 last:border-0">
                <div className="h-9 w-9 rounded-lg bg-amber-100 shrink-0 overflow-hidden flex items-center justify-center">
                  {item.thumbnail_url
                    ? <img src={item.thumbnail_url} alt="" className="h-full w-full object-cover" />
                    : <Package className="h-4 w-4 text-amber-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 leading-tight truncate">{item.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {item.category_path_string ?? '—'}
                    {item.updated_at && <span className="text-slate-300"> · {relTime(item.updated_at)}</span>}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge className={`border-0 text-[10px] font-bold ${item.stock_quantity === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                    {item.stock_quantity} left
                  </Badge>
                  <button
                    type="button"
                    className="text-slate-300 hover:text-violet-600 transition-colors"
                    onClick={() => { setStockEditItem(item); setStockEditOpen(true) }}
                    title="Edit product"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>

    {stockEditItem && (
      <ProductEditDialog
        product={stockEditItem ?? undefined}
        open={stockEditOpen}
        onOpenChange={(open) => {
          setStockEditOpen(open)
          if (!open) setStockEditItem(null)
        }}
        onUpdateProduct={async (updated) => {
          const refreshed = await fetchMyListingById(updated.product_uuid)
          if (refreshed) {
            setListings(prev => prev.map(l => l.product_uuid === updated.product_uuid ? (refreshed as MyListing) : l))
          }
        }}
      />
    )}
    </>
  )
}
