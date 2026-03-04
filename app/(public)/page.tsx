"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PropertyCard } from "@/components/property-card"
import { Property } from "@/types"
import Link from "next/link"
import { Search, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function IndexPage() {
  const router = useRouter()
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const fetchFeatured = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('status', 'available')
          .limit(3)
          .order('created_at', { ascending: false })

        if (error) {
          if (error.message === 'Fetch is aborted') return
          console.error("Supabase error fetching featured properties:", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint
          })
          throw error
        }
        if (!controller.signal.aborted) {
          setFeaturedProperties(data || [])
        }
      } catch (error: any) {
        if (error.name === 'AbortError' || error.message === 'Fetch is aborted') return
        console.error("Error fetching featured properties:", error?.message || error)
        if (error?.stack) console.error(error.stack)
      } finally {
        setLoading(false)
      }
    }

    fetchFeatured()

    return () => {
      controller.abort()
    }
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
    <div className="flex min-h-screen flex-col">
      <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Background Image Placeholder or Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-background to-background/50 z-10"></div>
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070"
            alt="Hero Background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container relative z-20 px-4 md:px-6">
          <div className="flex flex-col items-start gap-4 text-left max-w-[700px]">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Find your next home <br className="hidden sm:inline" />
              with <span className="text-primary">Confidence</span>
            </h1>
            <p className="max-w-[700px] text-lg text-muted-foreground sm:text-xl">
              The most trusted platform for rentals in Nigeria. Verified landlords, secure payments, and seamless tenancy management.
            </p>
          </div>

          <div className="mt-8 w-full max-w-sm sm:max-w-md bg-card/80 backdrop-blur p-4 rounded-lg shadow-lg">
            <form onSubmit={handleSearch} className="flex space-x-2">
              <Input
                placeholder="Search by city or area..."
                className="bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section className="container py-12 md:py-24 lg:py-32">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Featured Listings</h2>
            <p className="text-muted-foreground mt-2">Check out the newest properties on the market.</p>
          </div>
          <Link href="/listings">
            <Button variant="ghost">View all</Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : featuredProperties.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border rounded-xl bg-muted/20">
            <p className="text-muted-foreground">No featured properties available at the moment.</p>
          </div>
        )}
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary text-secondary-foreground">
        <div className="container px-4 md:px-6">
          <div className="grid gap-10 sm:px-10 md:grid-cols-2 md:gap-16">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                Are you a Landlord?
              </h2>
              <p className="max-w-[600px] text-secondary-foreground/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Manage your properties with ease. Screen tenants, collect rent online, and track maintenance requests all in one place.
              </p>
              <div className="flex gap-4">
                <Link href="/signup">
                  <Button variant="default" size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    List Your Property
                  </Button>
                </Link>
                <Link href="/features">
                  <Button variant="outline" size="lg" className="bg-transparent border-primary/20 hover:bg-primary/10 text-primary-foreground">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
