"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PropertyCard } from "@/components/property-card"
import { Property } from "@/types"
import Link from "next/link"
import { Search, Loader2, ArrowRight, ShieldCheck, Home, Wrench, ChevronRight, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function IndexPage() {
  const router = useRouter()
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('status', 'available')
          .limit(3)
          .order('created_at', { ascending: false })

        if (error) throw error
        setFeaturedProperties(data || [])
      } catch (error) {
        console.error("Error fetching featured properties:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/listings?q=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      router.push('/listings')
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white dark:bg-gray-950">
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative w-full pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Abstract Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-gray-50 dark:bg-gray-900/50">
          <div className="absolute -top-[30%] -right-[10%] w-[70%] h-[70%] rounded-full bg-blue-400/20 dark:bg-blue-600/10 blur-3xl" />
          <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-400/20 dark:bg-indigo-600/10 blur-3xl" />
        </div>

        <div className="container relative z-10 px-4 md:px-6 mx-auto text-center">
          <div className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800 px-3 py-1 text-sm font-medium text-blue-600 dark:text-blue-400 mb-8 tracking-tight">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2 animate-pulse"></span>
            The Future of Property Management is Here
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-7xl lg:text-7xl mb-6 text-gray-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Rent, Manage, and Maintain with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Absolute Ease.</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-300 md:text-xl mb-10 leading-relaxed">
            The all-in-one ecosystem connecting trusted landlords, verified tenants, and expert service providers. Seamless rentals start here.
          </p>

          {/* Floating Search Bar */}
          <div className="mx-auto w-full max-w-2xl p-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 relative">
              <div className="relative flex-grow flex items-center">
                <Search className="absolute left-4 h-5 w-5 text-gray-400" />
                <Input
                  className="w-full pl-12 h-14 bg-transparent border-none text-lg focus-visible:ring-0 shadow-none"
                  placeholder="Search by city, neighborhood, or zip..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="h-14 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold tracking-wide transition-all duration-300 shadow-lg shadow-blue-600/30">
                Find Homes
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. STATS / SOCIAL PROOF BANNER */}
      <section className="border-y border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-100 dark:divide-gray-800">
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">5K+</span>
              <span className="text-sm text-gray-500 font-medium uppercase tracking-wider mt-1">Active Listings</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl md:text-4xl font-extrabold text-blue-600">₦2M+</span>
              <span className="text-sm text-gray-500 font-medium uppercase tracking-wider mt-1">Rent Processed</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">99%</span>
              <span className="text-sm text-gray-500 font-medium uppercase tracking-wider mt-1">Satisfaction</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">24/7</span>
              <span className="text-sm text-gray-500 font-medium uppercase tracking-wider mt-1">Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VALUE PROPOSITION GRID */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">One Platform. <span className="text-blue-600">Everyone Wins.</span></h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Automate your cashflow, find your dream home, or grow your maintenance business on our secure infrastructure.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Landlord Card */}
            <div className="bg-white dark:bg-gray-950 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/20 dark:shadow-none hover:-translate-y-2 transition-transform duration-300">
              <div className="h-14 w-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-6">
                <ShieldCheck className="h-7 w-7 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold mb-3">For Landlords</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                Automate rent collection via integrated wallets, rapidly deploy verified handymen for repairs, and track your property financials in real-time.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-blue-500 mr-2" /> Guaranteed Rent Collection</li>
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-blue-500 mr-2" /> Seamless Maintenance Dispatch</li>
              </ul>
              <Link href="/signup">
                <Button className="w-full rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 dark:text-gray-900">Start Hosting</Button>
              </Link>
            </div>

            {/* Tenant Card */}
            <div className="bg-white dark:bg-gray-950 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/20 dark:shadow-none hover:-translate-y-2 transition-transform duration-300 relative transform md:-translate-y-4">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-3xl" />
              <div className="h-14 w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mb-6">
                <Home className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold mb-3">For Tenants</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                Discover verified homes, pay rent seamlessly through your dedicated digital wallet, and request emergency maintenance with a single tap.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-indigo-500 mr-2" /> Scam-Free Listings</li>
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-indigo-500 mr-2" /> Direct Chat with Landlords</li>
              </ul>
              <Link href="/listings">
                <Button className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">Find a Home</Button>
              </Link>
            </div>

            {/* Provider Card */}
            <div className="bg-white dark:bg-gray-950 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/20 dark:shadow-none hover:-translate-y-2 transition-transform duration-300">
              <div className="h-14 w-14 rounded-2xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center mb-6">
                <Wrench className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold mb-3">For Providers</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                Grow your service business. Bid on local plumbing, electrical, or cleaning jobs and get paid instantly to your wallet upon job completion.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-orange-500 mr-2" /> Daily Job Leads</li>
                <li className="flex items-center text-sm font-medium"><CheckCircleIcon className="h-5 w-5 text-orange-500 mr-2" /> Instant Secure Payouts</li>
              </ul>
              <Link href="/provider-signup">
                <Button className="w-full rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 dark:text-gray-900">Join Directory</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED LISTINGS */}
      <section className="py-24 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Latest Verified Listings</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg max-w-xl">Move into secure, highly-rated properties across the country. Fully vetted and ready for viewing.</p>
            </div>
            <Link href="/listings">
              <Button variant="outline" className="rounded-full px-6 gap-2">Explore All <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed rounded-3xl bg-gray-50 dark:bg-gray-900/20">
              <Home className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-xl font-medium text-gray-500">No properties available yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* 5. HOW IT WORKS (Timeline) */}
      <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600/10 blur-3xl rounded-full" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">How It Works</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Three simple steps to revolutionize your renting experience.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 text-center max-w-5xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center text-3xl font-bold mb-6 shadow-xl shadow-blue-600/30">1</div>
              <h3 className="text-xl font-bold mb-3">Create an Account</h3>
              <p className="text-gray-400">Sign up securely and complete our fast KYC verification process to unlock platform features.</p>
            </div>
            <div className="flex flex-col items-center relative">
              <div className="hidden md:block absolute top-10 -left-[15%] w-[30%] h-[2px] bg-gradient-to-r from-blue-600 to-transparent" />
              <div className="h-20 w-20 rounded-full bg-indigo-600 flex items-center justify-center text-3xl font-bold mb-6 shadow-xl shadow-indigo-600/30">2</div>
              <h3 className="text-xl font-bold mb-3">Fund Your Wallet</h3>
              <p className="text-gray-400">Load money into your secure digital wallet via bank transfer to pay rent or receive earnings instantly.</p>
            </div>
            <div className="flex flex-col items-center relative">
              <div className="hidden md:block absolute top-10 -left-[15%] w-[30%] h-[2px] bg-gradient-to-r from-indigo-600 to-transparent" />
              <div className="h-20 w-20 rounded-full bg-green-600 flex items-center justify-center text-3xl font-bold mb-6 shadow-xl shadow-green-600/30">3</div>
              <h3 className="text-xl font-bold mb-3">Transact Safely</h3>
              <p className="text-gray-400">Sign digital tenancy agreements, request maintenance, and enjoy a dispute-free ecosystem.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CTA / FOOTER */}
      <section className="py-20 bg-blue-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6">Ready to upgrade your living?</h2>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto mb-10">Join thousands of landlords, tenants, and service providers already benefiting from the most advanced property management network.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="h-14 px-8 bg-white text-blue-600 hover:bg-gray-100 rounded-xl font-bold text-lg w-full sm:w-auto">Get Started Free</Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="lg" className="h-14 px-8 border-white text-white hover:bg-white/10 rounded-xl font-bold text-lg w-full sm:w-auto">View Pricing</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function CheckCircleIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}
