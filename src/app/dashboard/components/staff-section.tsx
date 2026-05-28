"use client"

import { useState } from "react"
import type { ElementType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Users, UserPlus, Mail, ShieldCheck, UserX, UserCheck,
  Clock, Crown, Briefcase, HeadphonesIcon, PenSquare, Package,
} from "lucide-react"

type MemberRole =
  | "storefront_superadmin"
  | "storefront_admin"
  | "catalog_manager"
  | "order_manager"
  | "content_editor"
  | "support_agent"

type MemberStatus = "active" | "inactive" | "pending"

interface StaffMember {
  id: string
  name: string
  email: string
  role: MemberRole
  status: MemberStatus
  joined: string
  avatar: string
}

const ROLE_META: Record<MemberRole, { label: string; color: string; Icon: ElementType }> = {
  storefront_superadmin: { label: "Super Admin",     color: "bg-rose-100 text-rose-700",     Icon: Crown },
  storefront_admin:      { label: "Admin",           color: "bg-orange-100 text-orange-700", Icon: ShieldCheck },
  catalog_manager:       { label: "Catalog Manager", color: "bg-blue-100 text-blue-700",     Icon: Package },
  order_manager:         { label: "Order Manager",   color: "bg-violet-100 text-violet-700", Icon: Briefcase },
  content_editor:        { label: "Content Editor",  color: "bg-teal-100 text-teal-700",     Icon: PenSquare },
  support_agent:         { label: "Support Agent",   color: "bg-slate-100 text-slate-600",   Icon: HeadphonesIcon },
}

const STATUS_STYLE: Record<MemberStatus, string> = {
  active:   "bg-emerald-100 text-emerald-700",
  inactive: "bg-slate-100 text-slate-500",
  pending:  "bg-amber-100 text-amber-700",
}

const MOCK_MEMBERS: StaffMember[] = [
  { id: "s1", name: "Ariunbold B.",   email: "ariunbold@techbazaar.mn", role: "storefront_superadmin", status: "active",   joined: "Nov 2024", avatar: "AB" },
  { id: "s2", name: "Soyol-Erdene D.",email: "soyol@techbazaar.mn",    role: "storefront_admin",      status: "active",   joined: "Dec 2024", avatar: "SD" },
  { id: "s3", name: "Enkhjin T.",     email: "enkhjin@techbazaar.mn",  role: "catalog_manager",       status: "active",   joined: "Jan 2025", avatar: "ET" },
  { id: "s4", name: "Namuun G.",      email: "namuun@techbazaar.mn",   role: "order_manager",         status: "active",   joined: "Feb 2025", avatar: "NG" },
  { id: "s5", name: "Tsets-Erdene O.",email: "tsets@techbazaar.mn",    role: "support_agent",         status: "inactive", joined: "Mar 2025", avatar: "TO" },
  { id: "s6", name: "Pending User",   email: "new@techbazaar.mn",      role: "content_editor",        status: "pending",  joined: "—",        avatar: "?" },
]

const AVATAR_COLORS = [
  "from-indigo-400 to-violet-500",
  "from-orange-400 to-rose-500",
  "from-emerald-400 to-teal-500",
  "from-blue-400 to-cyan-500",
  "from-pink-400 to-rose-400",
  "from-slate-300 to-slate-400",
]

export function StaffSection() {
  const [members, setMembers] = useState<StaffMember[]>(MOCK_MEMBERS)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<MemberRole>("content_editor")

  const toggleStatus = (id: string) =>
    setMembers(prev => prev.map(m =>
      m.id === id ? { ...m, status: m.status === "active" ? "inactive" : "active" } : m
    ))

  const handleInvite = () => {
    if (!inviteEmail) return
    const newMember: StaffMember = {
      id: `s${Date.now()}`,
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole,
      status: "pending",
      joined: "—",
      avatar: inviteEmail[0].toUpperCase(),
    }
    setMembers(prev => [...prev, newMember])
    setInviteOpen(false)
    setInviteEmail("")
    setInviteRole("content_editor")
  }

  const counts = {
    active:  members.filter(m => m.status === "active").length,
    inactive:members.filter(m => m.status === "inactive").length,
    pending: members.filter(m => m.status === "pending").length,
  }

  return (
    <div className="space-y-5">
      {/* ── Stats ── */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active Members",  value: counts.active,   color: "text-emerald-600", bg: "from-emerald-50 to-teal-50   border-emerald-100", Icon: UserCheck },
          { label: "Inactive",        value: counts.inactive, color: "text-slate-500",   bg: "from-slate-50 to-slate-50    border-slate-100",    Icon: UserX },
          { label: "Pending Invites", value: counts.pending,  color: "text-amber-600",   bg: "from-amber-50 to-orange-50   border-amber-100",    Icon: Clock },
        ].map(({ label, value, color, bg, Icon }) => (
          <Card key={label} className={`bg-gradient-to-br ${bg} border`}>
            <CardContent className="pt-4 pb-3 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-xl bg-white/60 flex items-center justify-center shrink-0`}>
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
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Users className="h-4 w-4 text-indigo-500" /> Staff Members
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">Manage your team. Admins cannot touch Super Admin.</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={() => setInviteOpen(true)}
            className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md shadow-indigo-200"
          >
            <UserPlus className="h-3.5 w-3.5 mr-1.5" /> Invite Staff
          </Button>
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
              {members.map((member, idx) => {
                const { label: roleLabel, color: roleColor, Icon: RoleIcon } = ROLE_META[member.role]
                const isSuper = member.role === "storefront_superadmin"
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center shrink-0 shadow`}>
                          <span className="text-xs font-bold text-white">{member.avatar}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold flex items-center gap-1 w-fit px-2 ${roleColor}`}>
                        <RoleIcon className="h-3 w-3" />
                        {roleLabel}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] border-0 font-semibold capitalize ${STATUS_STYLE[member.status]}`}>
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{member.joined}</TableCell>
                    <TableCell className="text-right">
                      {!isSuper && member.status !== "pending" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-7 text-xs ${member.status === "active"
                            ? "text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                            : "text-emerald-600 hover:bg-emerald-50"
                          }`}
                          onClick={() => toggleStatus(member.id)}
                        >
                          {member.status === "active"
                            ? <><UserX className="h-3 w-3 mr-1" /> Deactivate</>
                            : <><UserCheck className="h-3 w-3 mr-1" /> Reinstate</>
                          }
                        </Button>
                      )}
                      {member.status === "pending" && (
                        <Badge className="bg-amber-100 text-amber-600 border-0 text-[10px]">
                          <Clock className="h-3 w-3 mr-1" /> Invite sent
                        </Badge>
                      )}
                      {isSuper && (
                        <span className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                          <Crown className="h-3 w-3 text-rose-400" /> Owner
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Role Reference ── */}
      <Card className="bg-gradient-to-br from-slate-50 to-indigo-50/30 border-slate-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role Reference</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
            {(Object.entries(ROLE_META) as [MemberRole, typeof ROLE_META[MemberRole]][]).map(([role, meta]) => (
              <div key={role} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-100">
                <div className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
                  <meta.Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{meta.label}</p>
                  <p className="text-[10px] text-slate-400 font-mono truncate">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Invite Dialog ── */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-indigo-500" /> Invite Staff Member
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">Email Address *</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="colleague@yourstore.mn"
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Role *</Label>
              <Select value={inviteRole} onValueChange={v => setInviteRole(v as MemberRole)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.entries(ROLE_META) as [MemberRole, typeof ROLE_META[MemberRole]][])
                    .filter(([role]) => role !== "storefront_superadmin")
                    .map(([role, meta]) => (
                      <SelectItem key={role} value={role}>
                        <span className="flex items-center gap-2">
                          <meta.Icon className="h-3.5 w-3.5" />
                          {meta.label}
                        </span>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground bg-slate-50 rounded-lg p-2.5">
              An invitation email will be sent. The invite expires in <strong>7 days</strong>.
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button
              onClick={handleInvite}
              disabled={!inviteEmail}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600"
            >
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
