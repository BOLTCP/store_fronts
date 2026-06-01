"use client"

import { useEffect, useState, useTransition } from "react"
import { Badge } from "@/components/ui/badge"
import { getCurrentStorefront, updateStorefrontProfile } from "../storefront-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import {
  Store, Globe, Phone, Mail, CreditCard, MapPin, Bell,
  Crown, Zap, AlertTriangle, Check, Shield,
} from "lucide-react"

const PAYMENT_METHODS = ["QPay", "SocialPay", "Golomt Pay", "Card (Visa / Mastercard)", "Cash on Delivery"]
const SHIPPING_ZONES = [
  { id: "z1", name: "Ulaanbaatar City",   desc: "Same-day / next-day delivery" },
  { id: "z2", name: "Domestic (MN)",      desc: "2–5 business days" },
  { id: "z3", name: "International",      desc: "7–21 business days" },
]

export function SettingsSection() {
  const [storeName, setStoreName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [website, setWebsite] = useState("")
  const [description, setDescription] = useState("")
  const [logoUrl, setLogoUrl] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [saved, setSaved] = useState(false)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    (async () => {
      const sf = await getCurrentStorefront()
      if (!sf) return
      setStoreName(sf.store_name ?? "")
      setBusinessName(sf.business_name ?? "")
      setPhone(sf.contact ?? "")
      setLogoUrl(sf.thumbnail_url ?? "")
    })()
  }, [])

  const saveProfile = () =>
    startTransition(async () => {
      const fd = new FormData()
      fd.set("store_name", storeName)
      fd.set("business_name", businessName)
      fd.set("contact", phone)
      fd.set("thumbnail_url", logoUrl)
      await updateStorefrontProfile(fd)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    })

  const [payments, setPayments] = useState<Record<string, boolean>>({
    "QPay": true, "SocialPay": true, "Golomt Pay": false,
    "Card (Visa / Mastercard)": true, "Cash on Delivery": true,
  })
  const [zones, setZones] = useState<Record<string, boolean>>({
    "z1": true, "z2": true, "z3": false,
  })

  const [notifs, setNotifs] = useState<Record<string, boolean>>({
    "New order":              true,
    "Order status change":    true,
    "Low stock alert":        true,
    "Staff invite accepted":  false,
    "Platform announcements": true,
    "Subscription reminders": true,
  })

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState("")

  return (
    <div className="max-w-3xl">
      <Tabs defaultValue="profile">
        <TabsList className="grid grid-cols-4 w-full mb-5">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="commerce">Commerce</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
        </TabsList>

        {/* ── Profile Tab ── */}
        <TabsContent value="profile" className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <Store className="h-4 w-4 text-indigo-500" /> Store Profile
              </CardTitle>
              <CardDescription className="text-xs">Your public-facing storefront identity.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Store Name *</Label>
                  <Input value={storeName} onChange={e => setStoreName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Business Name</Label>
                  <Input value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="Registered business name" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Contact Email
                  </Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" /> Phone Number
                  </Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Globe className="h-3 w-3" /> Website URL
                </Label>
                <Input value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Store Description</Label>
                <Textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Tell customers what you sell…"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Logo URL</Label>
                <Input value={logoUrl} onChange={e => setLogoUrl(e.target.value)} placeholder="https://cdn.techbazaar.mn/logo.png" />
              </div>
              <div className="flex justify-end items-center gap-3 pt-2">
                {saved && <span className="text-xs text-emerald-600 font-medium">Saved ✓</span>}
                <Button onClick={saveProfile} disabled={pending} className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md">
                  {pending ? "Saving…" : "Save Profile"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Commerce Tab ── */}
        <TabsContent value="commerce" className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <CreditCard className="h-4 w-4 text-indigo-500" /> Payment Methods
              </CardTitle>
              <CardDescription className="text-xs">Select which platform-approved methods to accept.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {PAYMENT_METHODS.map(pm => (
                <div key={pm} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${payments[pm] ? "bg-gradient-to-br from-indigo-400 to-violet-500" : "bg-slate-200"}`}>
                      <CreditCard className={`h-4 w-4 ${payments[pm] ? "text-white" : "text-slate-400"}`} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{pm}</span>
                  </div>
                  <Switch
                    checked={payments[pm]}
                    onCheckedChange={v => setPayments(prev => ({ ...prev, [pm]: v }))}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-indigo-500" /> Shipping Zones
              </CardTitle>
              <CardDescription className="text-xs">Select from platform-approved zones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {SHIPPING_ZONES.map(zone => (
                <div key={zone.id} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${zones[zone.id] ? "bg-gradient-to-br from-emerald-400 to-teal-500" : "bg-slate-200"}`}>
                      <MapPin className={`h-4 w-4 ${zones[zone.id] ? "text-white" : "text-slate-400"}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{zone.name}</p>
                      <p className="text-xs text-slate-500">{zone.desc}</p>
                    </div>
                  </div>
                  <Switch
                    checked={zones[zone.id]}
                    onCheckedChange={v => setZones(prev => ({ ...prev, [zone.id]: v }))}
                  />
                </div>
              ))}
              <div className="flex justify-end pt-1">
                <Button className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md">
                  Save Commerce Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Notifications Tab ── */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <Bell className="h-4 w-4 text-indigo-500" /> Email Notifications
              </CardTitle>
              <CardDescription className="text-xs">Choose what you want to be notified about.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {Object.entries(notifs).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center ${val ? "bg-indigo-100" : "bg-slate-100"}`}>
                      {val
                        ? <Check className="h-3 w-3 text-indigo-500" />
                        : <Bell className="h-3 w-3 text-slate-400" />
                      }
                    </div>
                    <span className="text-sm text-slate-700">{key}</span>
                  </div>
                  <Switch
                    checked={val}
                    onCheckedChange={v => setNotifs(prev => ({ ...prev, [key]: v }))}
                  />
                </div>
              ))}
              <div className="flex justify-end pt-3">
                <Button className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md">
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Subscription Tab ── */}
        <TabsContent value="subscription" className="space-y-5">
          {/* Current plan */}
          <Card className="bg-gradient-to-br from-indigo-50 to-violet-50 border-indigo-100">
            <CardContent className="pt-5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shrink-0">
                  <Crown className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-bold text-slate-800">Pro Plan</h3>
                    <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs font-bold">Active</Badge>
                  </div>
                  <p className="text-sm text-slate-600">₮150,000 / month · Renews June 1, 2026</p>
                  <div className="grid grid-cols-3 gap-3 mt-3">
                    {[
                      { label: "Products",     used: 127, max: 500 },
                      { label: "Staff Seats",  used: 4,   max: 10 },
                      { label: "Storage (GB)", used: 2.3, max: 10 },
                    ].map(({ label, used, max }) => (
                      <div key={label} className="bg-white/70 rounded-xl p-2.5">
                        <p className="text-[10px] text-slate-500 mb-1">{label}</p>
                        <div className="h-1.5 rounded-full bg-indigo-100 mb-1">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500"
                            style={{ width: `${(used / max) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs font-semibold text-slate-700">{used}/{max}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upgrade options */}
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                name: "Starter", price: "₮49,000", period: "/month",
                features: ["50 products", "3 staff seats", "2 GB storage", "Basic analytics"],
                color: "from-slate-400 to-slate-600", current: false,
              },
              {
                name: "Enterprise", price: "Custom", period: "",
                features: ["Unlimited products", "Unlimited staff", "100 GB storage", "Dedicated support", "Custom integrations"],
                color: "from-orange-400 to-rose-500", current: false,
                badge: "Contact Us",
              },
            ].map(plan => (
              <Card key={plan.name} className="border-slate-200 hover:border-indigo-200 transition-all">
                <CardContent className="pt-4">
                  <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-3 shadow`}>
                    <Zap className="h-4.5 w-4.5 text-white" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">{plan.name}</p>
                  <p className="text-xl font-extrabold text-slate-700 mt-0.5">{plan.price}<span className="text-xs font-normal text-slate-400">{plan.period}</span></p>
                  <ul className="space-y-1.5 mt-3 mb-4">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Check className="h-3 w-3 text-emerald-500 shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline" size="sm" className="w-full text-xs border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                    {plan.badge ?? "Downgrade"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Danger Zone */}
          <Card className="border-red-200 bg-gradient-to-br from-red-50 to-rose-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-4 w-4" /> Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-red-700">Request Account Deletion</p>
                  <p className="text-xs text-red-500">Permanently removes all your data. Platform admin must approve.</p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  Request Deletion
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-4 w-4" /> Request Account Deletion
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="bg-red-50 rounded-xl p-3 text-sm text-red-700">
              <p className="font-semibold">This action is irreversible.</p>
              <p className="mt-1 text-xs text-red-600">All your products, orders, media, and staff data will be permanently deleted after platform approval.</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">
                Type <span className="font-mono font-semibold">{storeName}</span> to confirm
              </Label>
              <Input
                value={deleteConfirm}
                onChange={e => setDeleteConfirm(e.target.value)}
                placeholder={storeName}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button
              variant="destructive"
              disabled={deleteConfirm !== storeName}
              onClick={() => setDeleteDialogOpen(false)}
            >
              <Shield className="h-3.5 w-3.5 mr-1.5" /> Submit Deletion Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
