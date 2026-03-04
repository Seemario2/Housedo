"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, MapPin, Bed, Bath, Share2, ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface PropertyDetails {
    id: string
    title: string
    description: string
    price: number
    address: string
    city: string
    state: string
    bedrooms: number
    bathrooms: number
    images: string[]
    status: string
    type: string
    landlord_id: string
    created_at: string
}

export default function PublicPropertyDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const [property, setProperty] = useState<PropertyDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [currentImageIndex, setCurrentImageIndex] = useState(0)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        fetchUser()
    }, [])

    useEffect(() => {
        const fetchProperty = async () => {
            if (!params.id) return

            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('id', params.id)
                .single()

            if (error) {
                console.error("Error fetching property:", error)
            } else {
                setProperty(data as PropertyDetails)
            }
            setLoading(false)
        }

        fetchProperty()
    }, [params.id])

    const nextImage = () => {
        if (!property?.images) return
        setCurrentImageIndex((prev) => (prev + 1) % property.images.length)
    }

    const prevImage = () => {
        if (!property?.images) return
        setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length)
    }

    const handleMessageLandlord = async () => {
        if (!user) {
            router.push("/login")
            return
        }

        if (!property) return

        // Check if conversation already exists
        const { data: existingConv } = await supabase
            .from('conversations')
            .select('id')
            .eq('tenant_id', user.id)
            .eq('landlord_id', property.landlord_id)
            .maybeSingle()

        if (existingConv) {
            router.push(`/messages?convId=${existingConv.id}`)
        } else {
            // Create new conversation
            const { data: newConv, error } = await supabase
                .from('conversations')
                .insert({
                    tenant_id: user.id,
                    landlord_id: property.landlord_id
                })
                .select()
                .single()

            if (error) {
                console.error("Error creating conversation:", error)
            } else {
                router.push(`/messages?convId=${newConv.id}`)
            }
        }
    }

    if (loading) {
        return (
            <div className="container flex justify-center items-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!property) {
        return (
            <div className="container py-20 text-center">
                <h2 className="text-2xl font-bold">Property not found</h2>
                <p className="text-muted-foreground mt-2">The property you are looking for might have been removed or is no longer available.</p>
                <Button className="mt-6" onClick={() => router.push('/listings')}>
                    Back to Listings
                </Button>
            </div>
        )
    }

    const hasImages = property.images && property.images.length > 0
    const multipleImages = hasImages && property.images.length > 1

    return (
        <div className="container py-8 md:py-12">
            <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Listings
                </Button>
                <Button variant="outline" size="sm">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                </Button>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-4">
                        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted group">
                            {hasImages ? (
                                <>
                                    <Image
                                        src={property.images[currentImageIndex]}
                                        alt={property.title}
                                        fill
                                        className="object-cover transition-opacity duration-300"
                                        priority
                                    />
                                    {multipleImages && (
                                        <>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 text-white hover:bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={prevImage}
                                            >
                                                <ChevronLeft className="h-6 w-6" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 text-white hover:bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={nextImage}
                                            >
                                                <ChevronRight className="h-6 w-6" />
                                            </Button>
                                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                                                {property.images.map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className={cn(
                                                            "h-1.5 w-1.5 rounded-full transition-all",
                                                            i === currentImageIndex ? "bg-white w-3" : "bg-white/50"
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </>
                            ) : (
                                <div className="flex h-full items-center justify-center bg-secondary">
                                    <span className="text-muted-foreground">No image available</span>
                                </div>
                            )}
                            <Badge className="absolute top-4 right-4 text-xs">
                                {property.status}
                            </Badge>
                        </div>

                        {multipleImages && (
                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                {property.images.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentImageIndex(i)}
                                        className={cn(
                                            "relative flex-shrink-0 w-24 aspect-video rounded-md overflow-hidden border-2 transition-all",
                                            i === currentImageIndex ? "border-primary shadow-sm" : "border-transparent opacity-60 hover:opacity-100"
                                        )}
                                    >
                                        <Image
                                            src={img}
                                            alt={`${property.title} thumbnail ${i + 1}`}
                                            fill
                                            className="object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{property.title}</h1>
                            <div className="flex items-center text-muted-foreground">
                                <MapPin className="mr-1 h-4 w-4 text-primary" />
                                <span>{property.address && `${property.address}, `}{property.city}, {property.state || 'Nigeria'}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-secondary/30 rounded-lg">
                            <div className="flex flex-col">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">Type</span>
                                <span className="font-semibold">{property.type || 'Residential'}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">Bedrooms</span>
                                <div className="flex items-center gap-2">
                                    <Bed className="h-4 w-4 text-primary" />
                                    <span className="font-semibold">{property.bedrooms || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">Bathrooms</span>
                                <div className="flex items-center gap-2">
                                    <Bath className="h-4 w-4 text-primary" />
                                    <span className="font-semibold">{property.bathrooms || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">Listed On</span>
                                <span className="font-semibold">{new Date(property.created_at).toLocaleDateString()}</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-xl font-bold">About this property</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {property.description || "No detailed description provided for this property."}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <Card className="sticky top-24">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold text-primary">
                                ₦{property.price.toLocaleString()}
                                <span className="text-sm font-normal text-muted-foreground ml-1">/ year</span>
                            </CardTitle>
                            <CardDescription>
                                Pricing is currently showing as annual rent.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Button
                                    className="w-full h-12 text-lg"
                                    onClick={() => {
                                        localStorage.setItem("pending_application_id", property.id)
                                        router.push("/signup")
                                    }}
                                >
                                    Apply for this Property
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full h-12 text-lg"
                                    onClick={handleMessageLandlord}
                                >
                                    Message Landlord
                                </Button>
                                <p className="text-xs text-center text-muted-foreground">
                                    You'll need to create an account to submit an application or chat.
                                </p>
                            </div>

                            <div className="pt-4 border-t">
                                <h4 className="font-semibold mb-2">Interested in a viewing?</h4>
                                <Link href="/contact" className="w-full">
                                    <Button variant="outline" className="w-full">Contact Support</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Safety Tips</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="text-sm space-y-2 text-muted-foreground list-disc pl-4">
                                <li>Always inspect the property in person.</li>
                                <li>Never pay money before signing a legal agreement.</li>
                                <li>Use our secure payment system for all transactions.</li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
