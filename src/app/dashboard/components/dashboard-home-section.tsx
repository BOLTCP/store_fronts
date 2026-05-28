"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  TrendingUp, ShoppingCart, Package, DollarSign,
  AlertTriangle, Crown, ArrowUpRight,
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts"

const WEEKLY_ORDERS = [
  { day: "Mon", orders: 12 },
  { day: "Tue", orders: 19 },
  { day: "Wed", orders: 8 },
  { day: "Thu", orders: 24 },
  { day: "Fri", orders: 31 },
  { day: "Sat", orders: 27 },
  { day: "Sun", orders: 15 },
]

const RECENT_ORDERS = [
  { id: "#ORD-4821", customer: "Munkh-Erdene B.", amount: 89000,  status: "pending",   time: "12 min ago" },
  { id: "#ORD-4820", customer: "Bayaraa D.",      amount: 124500, status: "confirmed", time: "1h ago" },
  { id: "#ORD-4819", customer: "Solongo T.",       amount: 45000,  status: "shipped",   time: "3h ago" },
  { id: "#ORD-4818", customer: "Enkhjargal S.",    amount: 212000, status: "delivered", time: "Yesterday" },
  { id: "#ORD-4817", customer: "Tsenguun G.",      amount: 67800,  status: "delivered", time: "Yesterday" },
]

const STATUS_STYLE: Record<string, string> = {
  pending:   "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-violet-100 text-violet-700",
  delivered: "bg-emerald-100 text-emerald-700",
}

const LOW_STOCK = [
  { name: "Samsung Galaxy A15 128GB", stock: 2, category: "Phones" },
  { name: "USB-C Fast Charger 65W",   stock: 1, category: "Accessories" },
  { name: "Wireless Earbuds Pro X",   stock: 3, category: "Audio" },
]

export function DashboardHomeSection() {
  return (
    <div className="space-y-5">
      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Monthly Revenue",  value: "₮12.4M",  delta: "+18%", Icon: DollarSign,  from: "from-indigo-500", to: "to-violet-600" },
          { label: "Total Orders",     value: "342",      delta: "+12%", Icon: ShoppingCart, from: "from-orange-400", to: "to-rose-500" },
          { label: "Active Products",  value: "127",      delta: "+5",   Icon: Package,      from: "from-emerald-400", to: "to-teal-500" },
          { label: "Avg Order Value",  value: "₮36.2K",  delta: "+8%",  Icon: TrendingUp,   from: "from-blue-400",   to: "to-cyan-500" },
        ].map(({ label, value, delta, Icon, from, to }) => (
          <Card key={label} className={`bg-gradient-to-br ${from} ${to} border-0 shadow-lg overflow-hidden`}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-white/75 font-medium">{label}</p>
                  <p className="text-2xl font-extrabold text-white mt-1 tracking-tight">{value}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <ArrowUpRight className="h-3 w-3 text-white/70" />
                    <span className="text-[11px] text-white/70 font-medium">{delta} vs last month</span>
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
        {/* ── Weekly Chart ── */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700">Weekly Order Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={WEEKLY_ORDERS} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.1)", fontSize: 13 }}
                  cursor={{ fill: "#f1f5f9" }}
                />
                <Bar dataKey="orders" fill="url(#barGrad)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ── Subscription Widget ── */}
        <Card className="bg-gradient-to-br from-violet-50 to-indigo-50 border-indigo-100">
          <CardContent className="pt-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shrink-0">
                <Crown className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Pro Plan</p>
                <p className="text-[11px] text-slate-500">Renews Jun 1, 2026</p>
              </div>
              <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-0 text-[10px] font-bold">Active</Badge>
            </div>

            <div className="space-y-3">
              {[
                { label: "Products",    used: 127, max: 500 },
                { label: "Staff seats", used: 4,   max: 10 },
                { label: "Storage (GB)",used: 2.3, max: 10 },
              ].map(({ label, used, max }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>{label}</span>
                    <span className="font-semibold">{used} / {max}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-indigo-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 transition-all"
                      style={{ width: `${Math.min((used / max) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button size="sm" className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md">
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Recent Orders ── */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-700">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-indigo-600 hover:text-indigo-700 h-7">
              View all →
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {RECENT_ORDERS.map(order => (
              <div
                key={order.id}
                className="flex items-center justify-between py-2.5 border-b last:border-0 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
                    <ShoppingCart className="h-4 w-4 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{order.id}</p>
                    <p className="text-xs text-slate-500">{order.customer}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-700">₮{order.amount.toLocaleString()}</p>
                  <div className="flex items-center gap-1.5 justify-end mt-0.5">
                    <Badge className={`text-[10px] px-1.5 py-0 h-4 border-0 font-medium ${STATUS_STYLE[order.status]}`}>
                      {order.status}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{order.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* ── Low Stock Alerts ── */}
        <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts
              <Badge className="ml-auto bg-amber-500 text-white border-0 text-[10px] h-4 px-1.5 font-bold">
                {LOW_STOCK.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {LOW_STOCK.map(item => (
              <div key={item.name} className="flex items-center justify-between py-2.5 border-b border-amber-100 last:border-0">
                <div className="min-w-0 mr-2">
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{item.name}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{item.category}</p>
                </div>
                <Badge className="shrink-0 bg-rose-100 text-rose-700 border-0 text-[10px] font-bold">
                  {item.stock} left
                </Badge>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full mt-3 text-xs border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300">
              Manage Inventory
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
