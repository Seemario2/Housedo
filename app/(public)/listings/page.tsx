"use client"

import { useState, useEffect, useCallback } from "react"
import { PropertyCard } from "@/components/property-card"
import { Property } from "@/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, Loader2, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

function ListingsContent() {
    const searchParams = useSearchParams()
    const [properties, setProperties] = useState<Property[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || "")
    const [propertyType, setPropertyType] = useState<string>("all")
    const [priceRange, setPriceRange] = useState<string>("all")
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    const fetchProperties = useCallback(async (signal?: AbortSignal) => {
        setLoading(true)
        try {
            let query = supabase
                .from('properties')
                .select('*')
                .eq('status', 'available')

            if (searchQuery) {
                query = query.or(`city.ilike.%${searchQuery}%,area.ilike.%${searchQuery}%,title.ilike.%${searchQuery}%`)
            }

            if (propertyType !== "all") {
                query = query.eq('type', propertyType)
            }

            if (priceRange !== "all") {
                const [min, max] = priceRange.split('-').map(Number)
                if (max) {
                    query = query.gte('price', min).lte('price', max)
                } else {
                    query = query.gte('price', min)
                }
            }

            const { data, error } = await query.order('created_at', { ascending: false })

            if (error) throw error
            if (!signal?.aborted) {
                setProperties(data || [])
            }
        } catch (error: any) {
            if (error?.name === 'AbortError' || error?.message?.includes('aborted') || error?.message?.includes('AbortError')) return
            console.error("Error fetching properties:", error)
        } finally {
            if (!signal?.aborted) {
                setLoading(false)
            }
        }
    }, [searchQuery, propertyType, priceRange])

    useEffect(() => {
        const query = searchParams.get('q')
        if (query) {
            setSearchQuery(query)
        }
    }, [searchParams])

    useEffect(() => {
        const controller = new AbortController()
        const timer = setTimeout(() => {
            fetchProperties(controller.signal)
        }, 300)

        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [fetchProperties])

    const resetFilters = () => {
        setSearchQuery("")
        setPropertyType("all")
        setPriceRange("all")
    }

    return (
        <div className="container py-8 md:py-12">
            <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between md:items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Browse Listings</h1>
                    <p className="text-muted-foreground mt-2">Find your next property from our verified listings.</p>
                </div>
                <div className="flex w-full max-w-xl flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search location, area..."
                            className="pl-9"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button
                        variant={isFilterOpen ? "secondary" : "outline"}
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="gap-2"
                    >
                        <Filter className="h-4 w-4" />
                        Filters
                    </Button>
                    {(searchQuery || propertyType !== "all" || priceRange !== "all") && (
                        <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs">
                            <X className="mr-1 h-3 w-3" /> Clear
                        </Button>
                    )}
                </div>
            </div>

            {isFilterOpen && (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-8 p-6 bg-card border rounded-xl shadow-sm animate-in fade-in zoom-in-95 duration-200">
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Property Type</label>
                        <Select value={propertyType} onValueChange={setPropertyType}>
                            <SelectTrigger className="h-11 bg-background">
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="Apartment">Apartment</SelectItem>
                                <SelectItem value="Studio">Studio</SelectItem>
                                <SelectItem value="Duplex">Duplex</SelectItem>
                                <SelectItem value="Office">Office</SelectItem>
                                <SelectItem value="House">House</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Price Range (Annual)</label>
                        <Select value={priceRange} onValueChange={setPriceRange}>
                            <SelectTrigger className="h-11 bg-background">
                                <SelectValue placeholder="Any Price" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Any Price</SelectItem>
                                <SelectItem value="0-500000">Under ₦500k</SelectItem>
                                <SelectItem value="500000-1500000">₦500k - ₦1.5M</SelectItem>
                                <SelectItem value="1500000-3000000">₦1.5M - ₦3M</SelectItem>
                                <SelectItem value="3000000-5000000">₦3M - ₦5M</SelectItem>
                                <SelectItem value="5000000-10000000">₦5M - ₦10M</SelectItem>
                                <SelectItem value="10000000">Above ₦10M</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-end lg:justify-end">
                        <Button
                            variant="ghost"
                            onClick={resetFilters}
                            className="h-11 px-4 text-xs font-semibold text-muted-foreground hover:text-foreground"
                        >
                            <X className="mr-2 h-4 w-4" />
                            Reset Filters
                        </Button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-muted-foreground">Fetching listings...</p>
                </div>
            ) : properties.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {properties.map((property) => (
                        <PropertyCard key={property.id} property={property} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed rounded-xl">
                    <h3 className="text-xl font-semibold">No properties found</h3>
                    <p className="text-muted-foreground mt-2">Try adjusting your search or filters to find what you're looking for.</p>
                    <Button variant="outline" className="mt-6" onClick={resetFilters}>
                        Clear All Filters
                    </Button>
                </div>
            )}
        </div>
    )
}

export default function ListingsPage() {
    return (
        <Suspense fallback={
            <div className="container py-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading listings...</p>
            </div>
        }>
            <ListingsContent />
        </Suspense>
    )
}
