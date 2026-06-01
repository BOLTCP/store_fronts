"use client"

import { useEffect, useState, useTransition } from "react"
import type { ElementType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Users, UserX, UserCheck, Crown, ShieldCheck, HeadphonesIcon, Loader2, Clock,
} from "lucide-react"
import { fetchStaff, setStaffActive, type StaffMember } from "../storefront-actions"

const ROLE_META: Record<string, { label: string; color: string; Icon: ElementType }> = {
  storefront_superadmin: { label: "Super Admin", color: "bg-rose-100 text-rose-700",     Icon: Crown },
  storefront_admin:      { label: "Admin",       color: "bg-orange-100 text-orange-700", Icon: ShieldCheck },
  storefront_support:    { label: "Support",     color: "bg-slate-100 text-slate-600",   Icon: HeadphonesIcon },
}

const AVATAR_COLORS = [
  "from-indigo-400 to-violet-500", "from-orange-400 to-rose-500",
  "from-emerald-400 to-teal-500", "from-blue-400 to-cyan-500",
  "from-pink-400 to-rose-400", "from-slate-300 to-slate-400",
]

export function StaffSection() {
  const [members, setMembers] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [pending, startTransition] = useTransition()

  async function reload() {
    setLoading(true)
    try { setMembers(await fetchStaff()) } finally { setLoading(false) }
  }
  useEffect(() => { reload() }, [])

  const toggle = (m: StaffMember) =>
    startTransition(async () => { await setStaffActive(m.uuid, !m.is_active); await reload() })

  const counts = {
    active: members.filter(m => m.is_active).length,
    inactive: members.filter(m => !m.is_active).length,
  }

  const initials = (m: StaffMember) =>
    (m.name ?? m.login_name ?? "?").slice(0, 2).toUpperCase()

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active Members", value: counts.active, color: "text-emerald-600", bg: "from-emerald-50 to-teal-50 border-emerald-100", Icon: UserCheck },
          { label: "Inactive", value: counts.inactive, color: "text-slate-500", bg: "from-slate-50 to-slate-50 border-slate-100", Icon: UserX },
          { label: "Total", value: members.length, color: "text-indigo-600", bg: "from-indigo-50 to-violet-50 border-indigo-100", Icon: Users },
        ].map(({ label, value, color, bg, Icon }) => (
          <Card key={label} className={`bg-gradient-to-br ${bg} border`}>
            <CardContent className="pt-4 pb-3 flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-white/60 flex items-center justify-center shrink-0">
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <Users className="h-4 w-4 text-indigo-500" /> Staff Members
          </CardTitle>
          <CardDescription className="text-xs mt-0.5">Members of your storefront. Super Admin cannot be deactivated.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow><TableCell colSpan={5} className="text-center h-24 text-slate-400"><Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading…</TableCell></TableRow>
              )}
              {!loading && members.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No staff members.</TableCell></TableRow>
              )}
              {!loading && members.map((m, idx) => {
                const meta = ROLE_META[m.role_key ?? ""] ?? { label: m.role_key ?? "Member", color: "bg-slate-100 text-slate-600", Icon: Users }
                const isSuper = m.role_key === "storefront_superadmin"
                const RoleIcon = meta.Icon
                return (
                  <TableRow key={m.uuid}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center shrink-0 shadow`}>
                          <span className="text-xs font-bold text-white">{initials(m)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{m.name ?? m.login_name ?? "—"}</p>
                          <p className="text-xs text-muted-foreground font-mono">{m.login_name ?? m.user_uuid?.slice(0, 8)}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold flex items-center gap-1 w-fit px-2 ${meta.color}`}>
                        <RoleIcon className="h-3 w-3" />{meta.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold ${m.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {m.is_active ? "active" : "inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {m.created_at ? new Date(m.created_at).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {isSuper ? (
                        <span className="text-xs text-slate-400 flex items-center gap-1 justify-end"><Crown className="h-3 w-3 text-rose-400" /> Owner</span>
                      ) : (
                        <Button
                          variant="ghost" size="sm" disabled={pending}
                          className={`h-7 text-xs ${m.is_active ? "text-rose-500 hover:bg-rose-50 hover:text-rose-600" : "text-emerald-600 hover:bg-emerald-50"}`}
                          onClick={() => toggle(m)}
                        >
                          {m.is_active ? <><UserX className="h-3 w-3 mr-1" /> Deactivate</> : <><UserCheck className="h-3 w-3 mr-1" /> Reinstate</>}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-slate-50 to-indigo-50/30 border-slate-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-3.5 w-3.5" /> Inviting new staff
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-slate-500">
            New staff join by registering and being linked to this storefront. Role management uses the platform roles:
            <span className="font-mono"> storefront_superadmin</span>, <span className="font-mono">storefront_admin</span>, <span className="font-mono">storefront_support</span>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
