import { login } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Store, Package, ShoppingCart, Users, CheckCircle } from 'lucide-react'
import Link from 'next/link'

interface LoginProps {
  searchParams: Promise<{ error?: string }>
}

export default async function LoginPage({ searchParams }: LoginProps) {
  const { error } = await searchParams

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950">

      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex w-[46%] flex-col justify-between p-14">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-lg shadow-violet-900/50">
            <Store className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold text-white tracking-tight">ShopperMan</span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-5xl font-extrabold text-white leading-tight">
              Your store,<br />your way.
            </h1>
            <p className="text-indigo-300 mt-4 text-lg leading-relaxed">
              The all-in-one PIM portal for modern storefronts in Mongolia.
            </p>
          </div>
          <div className="space-y-3.5">
            {[
              { Icon: Package,      text: "Manage your entire product catalogue" },
              { Icon: ShoppingCart, text: "Process orders with real-time tracking" },
              { Icon: Users,        text: "Invite and manage your store team" },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-indigo-300" />
                </div>
                <span className="text-indigo-200 text-sm">{text}</span>
              </div>
            ))}
          </div>

          {/* Social proof chip */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-2">
            <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-xs text-indigo-200 font-medium">Trusted by 200+ storefronts across Mongolia</span>
          </div>
        </div>

        <p className="text-indigo-500 text-xs">© 2026 ShopperMan · Multi-tenant commerce platform</p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow">
              <Store className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-white">ShopperMan</span>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl shadow-black/40 p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Welcome back</h2>
              <p className="text-sm text-slate-500 mt-1">Sign in to your storefront portal</p>
            </div>

            <form action={login} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</label>
                <Input
                  name="email" type="email" placeholder="admin@yourstore.com" required
                  className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-400 h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Password</label>
                <Input
                  name="password" type="password" placeholder="••••••••" required
                  className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-400 h-10"
                />
              </div>

              {error && (
                <div className="p-3 text-xs font-medium rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                  {decodeURIComponent(error)}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-10 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white border-0 shadow-md shadow-indigo-200 font-semibold"
              >
                Sign In
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-xs text-slate-400">new here?</span>
              </div>
            </div>

            <Link href="/register" className="block">
              <Button
                variant="outline"
                className="w-full h-10 border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 font-semibold transition-all"
              >
                Create an account with us →
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}