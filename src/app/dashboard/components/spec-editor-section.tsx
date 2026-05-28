"use client"

import { useState } from "react"
import type { ElementType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import { Lock, Plus, Pencil, Trash2, Shield, SlidersHorizontal, Type, Hash, ToggleLeft } from "lucide-react"

type FieldType = "text" | "number" | "boolean" | "select"

interface SpecField {
  id: string
  key: string
  display_label: string
  type: FieldType
  unit?: string
  platform_defined: boolean
  custom_label?: string
  allowed_values?: string
}

const PLATFORM_FIELDS: SpecField[] = [
  { id: "pf1", key: "brand",          display_label: "Brand",           type: "text",    platform_defined: true },
  { id: "pf2", key: "model",          display_label: "Model Number",    type: "text",    platform_defined: true },
  { id: "pf3", key: "storage_gb",     display_label: "Storage (GB)",    type: "number",  unit: "GB",  platform_defined: true },
  { id: "pf4", key: "ram_gb",         display_label: "RAM (GB)",        type: "number",  unit: "GB",  platform_defined: true },
  { id: "pf5", key: "display_inches", display_label: "Display Size",    type: "number",  unit: "in",  platform_defined: true },
  { id: "pf6", key: "battery_mah",    display_label: "Battery Capacity",type: "number",  unit: "mAh", platform_defined: true },
  { id: "pf7", key: "os",             display_label: "Operating System",type: "select",  allowed_values: "Android,iOS,Windows,Other", platform_defined: true },
  { id: "pf8", key: "has_5g",         display_label: "5G Support",      type: "boolean", platform_defined: true },
]

const CATEGORIES_WITH_SPECS = ["Smartphones", "Earbuds", "Chargers"]

const TYPE_ICON: Record<FieldType, ElementType> = {
  text:    Type,
  number:  Hash,
  boolean: ToggleLeft,
  select:  SlidersHorizontal,
}
const TYPE_COLOR: Record<FieldType, string> = {
  text:    "bg-blue-100 text-blue-600",
  number:  "bg-indigo-100 text-indigo-600",
  boolean: "bg-amber-100 text-amber-600",
  select:  "bg-violet-100 text-violet-600",
}

export function SpecEditorSection() {
  const [selectedCategory, setSelectedCategory] = useState("Smartphones")
  const [platformFields, setPlatformFields] = useState<SpecField[]>(PLATFORM_FIELDS)
  const [extensionFields, setExtensionFields] = useState<SpecField[]>([
    { id: "ef1", key: "warranty_months", display_label: "Warranty (months)", type: "number", unit: "mo", platform_defined: false },
  ])
  const [addOpen, setAddOpen] = useState(false)
  const [relabelTarget, setRelabelTarget] = useState<SpecField | null>(null)
  const [newKey, setNewKey] = useState("")
  const [newLabel, setNewLabel] = useState("")
  const [newType, setNewType] = useState<FieldType>("text")
  const [newUnit, setNewUnit] = useState("")
  const [newAllowed, setNewAllowed] = useState("")
  const [customLabel, setCustomLabel] = useState("")

  const handleAddExtension = () => {
    if (!newKey || !newLabel) return
    const field: SpecField = {
      id: `ef${Date.now()}`,
      key: newKey.toLowerCase().replace(/\s+/g, "_"),
      display_label: newLabel,
      type: newType,
      unit: newUnit || undefined,
      allowed_values: newAllowed || undefined,
      platform_defined: false,
    }
    setExtensionFields(prev => [...prev, field])
    setAddOpen(false)
    setNewKey(""); setNewLabel(""); setNewType("text"); setNewUnit(""); setNewAllowed("")
  }

  const handleRelabel = () => {
    if (!relabelTarget || !customLabel) return
    setPlatformFields(prev => prev.map(f =>
      f.id === relabelTarget.id ? { ...f, custom_label: customLabel } : f
    ))
    setRelabelTarget(null)
    setCustomLabel("")
  }

  return (
    <div className="space-y-5">
      {/* ── Category selector ── */}
      <div className="flex items-center gap-3">
        <Label className="text-sm font-semibold text-slate-700 shrink-0">Category:</Label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES_WITH_SPECS.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge className="bg-indigo-100 text-indigo-700 border-0 text-xs">
          {platformFields.length + extensionFields.length} total fields
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ── Platform-Defined Fields ── */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Shield className="h-4 w-4 text-slate-400" />
              Platform-Defined Fields
            </CardTitle>
            <CardDescription className="text-xs">
              Locked by platform. You can only relabel the display name.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {platformFields.map(field => {
              const TypeIcon = TYPE_ICON[field.type]
              return (
                <div
                  key={field.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-100 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 ${TYPE_COLOR[field.type]}`}>
                      <TypeIcon className="h-3 w-3" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 leading-tight">
                        {field.custom_label ?? field.display_label}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">{field.key}{field.unit ? ` · ${field.unit}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge className={`text-[10px] border-0 px-1.5 h-4 font-medium ${TYPE_COLOR[field.type]}`}>
                      {field.type}
                    </Badge>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => { setRelabelTarget(field); setCustomLabel(field.custom_label ?? field.display_label) }}
                      title="Relabel display name"
                    >
                      <Pencil className="h-3 w-3 text-slate-400" />
                    </Button>
                    <Lock className="h-3 w-3 text-slate-300 shrink-0" />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* ── Your Extension Fields ── */}
        <Card className="border-indigo-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
                  Your Extension Fields
                </CardTitle>
                <CardDescription className="text-xs">
                  Custom fields scoped to your storefront.
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={() => setAddOpen(true)}
                className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" /> Add Field
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {extensionFields.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-2">
                  <Plus className="h-5 w-5 text-indigo-300" />
                </div>
                <p className="text-sm text-slate-500">No extension fields yet.</p>
                <p className="text-xs text-slate-400">Add custom fields for {selectedCategory}.</p>
              </div>
            )}
            {extensionFields.map(field => {
              const TypeIcon = TYPE_ICON[field.type]
              return (
                <div
                  key={field.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-indigo-50/60 border border-indigo-100 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 ${TYPE_COLOR[field.type]}`}>
                      <TypeIcon className="h-3 w-3" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 leading-tight">{field.display_label}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{field.key}{field.unit ? ` · ${field.unit}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge className={`text-[10px] border-0 px-1.5 h-4 font-medium ${TYPE_COLOR[field.type]}`}>
                      {field.type}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                      <Pencil className="h-3 w-3 text-slate-400" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={() => setExtensionFields(prev => prev.filter(f => f.id !== field.id))}
                    >
                      <Trash2 className="h-3 w-3 text-rose-400" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {/* ── Add Extension Field Dialog ── */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-indigo-500" /> Add Extension Field
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Key *</Label>
                <Input value={newKey} onChange={e => setNewKey(e.target.value)} placeholder="e.g. warranty_months" className="font-mono text-sm" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Display Label *</Label>
                <Input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="e.g. Warranty (months)" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Field Type</Label>
                <Select value={newType} onValueChange={v => setNewType(v as FieldType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="select">Select</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Unit (optional)</Label>
                <Input value={newUnit} onChange={e => setNewUnit(e.target.value)} placeholder="e.g. mo, kg, in" />
              </div>
            </div>
            {newType === "select" && (
              <div>
                <Label className="text-xs text-muted-foreground">Allowed Values (comma-separated)</Label>
                <Input value={newAllowed} onChange={e => setNewAllowed(e.target.value)} placeholder="e.g. 12,24,36" />
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button
              onClick={handleAddExtension}
              disabled={!newKey || !newLabel}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0"
            >
              Add Field
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Relabel Dialog ── */}
      {relabelTarget && (
        <Dialog open={!!relabelTarget} onOpenChange={o => { if (!o) setRelabelTarget(null) }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-indigo-500" /> Relabel Display Name
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="text-xs text-slate-500">Platform key: <span className="font-mono font-medium">{relabelTarget.key}</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Original: <span className="font-medium">{relabelTarget.display_label}</span></p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Your Display Label</Label>
                <Input value={customLabel} onChange={e => setCustomLabel(e.target.value)} placeholder={relabelTarget.display_label} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleRelabel} disabled={!customLabel} className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0">
                Save Label
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
