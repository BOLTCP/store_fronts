"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { register } from "./actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Store, Crown, Zap, Check, ChevronLeft, ArrowRight,
  User, Mail, Lock, Phone, Building2, Briefcase,
} from "lucide-react"
import Link from "next/link"

type Plan = "starter" | "pro"

const PLANS = [
  {
    key: "starter" as Plan,
    name: "Starter",
    price: "Free",
    period: "",
    badge: null,
    Icon: Zap,
    gradient: "from-slate-500 to-slate-700",
    ring: "ring-slate-400",
    features: [
      "50 products",
      "3 staff seats",
      "2 GB media storage",
      "Basic analytics",
      "Standard support",
    ],
  },
  {
    key: "pro" as Plan,
    name: "Pro",
    price: "₮150,000",
    period: "/month",
    badge: "Most Popular",
    Icon: Crown,
    gradient: "from-indigo-500 to-violet-600",
    ring: "ring-indigo-400",
    features: [
      "500 products",
      "10 staff seats",
      "10 GB media storage",
      "Advanced analytics",
      "Priority support",
      "Custom spec fields",
    ],
  },
]

function RegisterContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get("error")

  const [step, setStep] = useState<1 | 2>(1)
  const [plan, setPlan] = useState<Plan>("starter")

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 flex flex-col items-center justify-center p-6">

      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-lg shadow-violet-900/50">
          <Store className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-extrabold text-white tracking-tight">ShopperMan</span>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-8">
        {[
          { n: 1, label: "Choose Plan" },
          { n: 2, label: "Your Details" },
        ].map(({ n, label }, i) => (
          <div key={n} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step >= n
                  ? "bg-gradient-to-br from-indigo-400 to-violet-500 text-white shadow-md shadow-violet-900/50"
                  : "bg-white/10 text-indigo-300"
              }`}>
                {step > n ? <Check className="h-3.5 w-3.5" /> : n}
              </div>
              <span className={`text-xs font-semibold ${step >= n ? "text-indigo-200" : "text-indigo-400"}`}>
                {label}
              </span>
            </div>
            {i === 0 && (
              <div className={`h-px w-8 transition-all ${step >= 2 ? "bg-indigo-400" : "bg-white/10"}`} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1: Plan Picker ── */}
      {step === 1 && (
        <div className="w-full max-w-2xl space-y-5">
          <div className="text-center space-y-1 mb-6">
            <h2 className="text-3xl font-extrabold text-white">Choose your plan</h2>
            <p className="text-indigo-300 text-sm">You can upgrade anytime from Settings.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PLANS.map(({ key, name, price, period, badge, Icon, gradient, ring, features }) => (
              <button
                key={key}
                onClick={() => setPlan(key)}
                className={`relative text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
                  plan === key
                    ? `bg-white/10 backdrop-blur border-indigo-400 ring-2 ${ring} ring-offset-2 ring-offset-transparent shadow-2xl scale-[1.02]`
                    : "bg-white/5 backdrop-blur border-white/10 hover:bg-white/10 hover:border-white/20"
                }`}
              >
                {badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 text-[11px] font-bold shadow-lg px-3">
                      {badge}
                    </Badge>
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  {plan === key && (
                    <div className="h-6 w-6 rounded-full bg-indigo-500 flex items-center justify-center">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </div>
                  )}
                </div>

                <p className="text-lg font-bold text-white">{name}</p>
                <div className="flex items-baseline gap-0.5 mt-0.5 mb-4">
                  <span className="text-2xl font-extrabold text-white">{price}</span>
                  {period && <span className="text-sm text-indigo-300">{period}</span>}
                </div>

                <ul className="space-y-2">
                  {features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-indigo-200">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <Button
            onClick={() => setStep(2)}
            className="w-full h-12 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white border-0 shadow-lg shadow-indigo-900/50 font-bold text-base"
          >
            Continue with {PLANS.find(p => p.key === plan)?.name}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>

          <p className="text-center text-sm text-indigo-400">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-300 font-semibold hover:text-white transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      )}

      {/* ── Step 2: Registration Form ── */}
      {step === 2 && (
        <div className="w-full max-w-lg">
          <button
            onClick={() => setStep(1)}
            className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-200 text-sm font-medium mb-5 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" /> Back to plans
          </button>

          <div className="bg-white rounded-2xl shadow-2xl shadow-black/40 p-8 space-y-6">
            {/* Plan badge */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Create your account</h2>
                <p className="text-sm text-slate-500 mt-0.5">Get your storefront live in minutes.</p>
              </div>
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-full px-3 py-1.5 transition-colors"
              >
                {plan === "pro"
                  ? <Crown className="h-3 w-3" />
                  : <Zap className="h-3 w-3" />
                }
                {plan === "pro" ? "Pro Plan" : "Starter — Free"}
              </button>
            </div>

            <form action={register} className="space-y-5">
              <input type="hidden" name="plan" value={plan} />

              {/* Personal Details */}
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> Personal Details
                </p>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">First Name *</label>
                      <Input name="name" placeholder="Munkh-Erdene" required className="bg-slate-50 border-slate-200 h-10" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Last Name *</label>
                      <Input name="surname" placeholder="Batbold" required className="bg-slate-50 border-slate-200 h-10" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Mail className="h-3 w-3" /> Email Address *
                    </label>
                    <Input name="email" type="email" placeholder="you@yourstore.com" required className="bg-slate-50 border-slate-200 h-10" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Password *
                      </label>
                      <Input name="password" type="password" placeholder="Min. 8 chars" required minLength={8} className="bg-slate-50 border-slate-200 h-10" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <Phone className="h-3 w-3" /> Phone *
                      </label>
                      <Input name="phone" type="tel" placeholder="+976 9911 0000" required className="bg-slate-50 border-slate-200 h-10" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Store Details */}
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> Store Details
                </p>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Store className="h-3 w-3" /> Store Name *
                    </label>
                    <Input name="store_name" placeholder="e.g. Tech Bazaar" required className="bg-slate-50 border-slate-200 h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Briefcase className="h-3 w-3" /> Legal Business Name *
                    </label>
                    <Input name="business_name" placeholder="e.g. Tech Bazaar LLC" required className="bg-slate-50 border-slate-200 h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Phone className="h-3 w-3" /> Store Contact (phone or email) *
                    </label>
                    <Input name="contact" placeholder="e.g. +976 7700 0000 or sales@store.com" required className="bg-slate-50 border-slate-200 h-10" />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 text-xs font-medium rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                  {decodeURIComponent(error)}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white border-0 shadow-md shadow-indigo-200 font-bold text-sm"
              >
                Create My Storefront →
              </Button>

              <p className="text-center text-xs text-slate-400">
                By registering you agree to our{" "}
                <span className="text-indigo-500 font-medium">Terms of Service</span> and{" "}
                <span className="text-indigo-500 font-medium">Privacy Policy</span>.
              </p>
            </form>
          </div>

          <p className="text-center text-sm text-indigo-400 mt-4">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-300 font-semibold hover:text-white transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
    </div>}>
      <RegisterContent />
    </Suspense>
  )
}
