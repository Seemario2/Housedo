"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { User as SupabaseUser } from "@supabase/supabase-js"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, MapPin, Bed, Bath, User } from "lucide-react"
import Image from "next/image"

import { RentalApplicationForm } from "@/components/tenant/rental-application-form"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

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
    monthly_rent: number
    created_at: string
    landlord_id: string
    rentals: {
        id: string
        status: string
        tenant_id: string
        tenant: {
            name: string
            email: string
            phone: string
        }
    }[]
}

export default function PropertyDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const [property, setProperty] = useState<PropertyDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState<SupabaseUser | null>(null)
    const [userRole, setUserRole] = useState<string | null>(null)
    const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false)
    const [hasApplied, setHasApplied] = useState(false)

    useEffect(() => {
        const fetchData = async () => {
            if (!params.id) return
            console.log("Fetching data for property ID:", params.id)

            // Get user
            const { data: { user }, error: userError } = await supabase.auth.getUser()
            if (userError) console.error("Error getting user:", userError)
            setUser(user)

            if (user) {
                console.log("Checking profile for user:", user.id)
                const { data: profiles, error: profileError } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)

                if (profileError) {
                    console.error("Profile check error:", profileError.message)
                } else if (profiles && profiles.length > 0) {
                    console.log("Profile found, role:", profiles[0].role)
                    setUserRole(profiles[0].role)
                } else {
                    console.warn("No profile record found for this user.")
                }
            }

            console.log("Fetching property details...")
            const { data, error } = await supabase
                .from('properties')
                .select(`
                    *,
                    rentals (
                        id,
                        status,
                        tenant_id,
                        tenant:profiles!tenant_id (
                            name,
                            email,
                            phone
                        )
                    )
                `)
                .eq('id', params.id)
                .single()

            if (error) {
                console.error("Property fetch error:", error.message)
                console.debug("Full Fetch Error:", error)
            } else {
                console.log("Property data loaded")
                const typedData = data as unknown as PropertyDetails
                setProperty(typedData)
                // Check if this specific user has already applied
                if (user) {
                    const existingApp = typedData.rentals?.find((r) => r.tenant_id === user.id)
                    if (existingApp) setHasApplied(true)
                }
            }
            setLoading(false)
        }

        fetchData()
    }, [params.id])

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
    }

    if (!property) {
        return <div className="p-8">Property not found.</div>
    }

    const activeRental = property.rentals?.find(r => r.status === 'approved' || r.status === 'active')
    const isOwner = user?.id === property.landlord_id
    const isTenant = userRole === 'tenant'

    const handleApplySuccess = () => {
        setIsApplyDialogOpen(false)
        setHasApplied(true)
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center space-x-2 mb-4">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="col-span-2 space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-2xl">{property.title}</CardTitle>
                                    <CardDescription className="flex items-center mt-1">
                                        <MapPin className="mr-1 h-3 w-3" />
                                        {property.address}, {property.city}
                                    </CardDescription>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <Badge variant={property.status === 'available' ? 'default' : property.status === 'rented' ? 'secondary' : 'outline'}>
                                        {property.status}
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {property.images && property.images.length > 0 && (
                                <div className="mb-6 rounded-md overflow-hidden bg-muted aspect-video relative">
                                    <Image
                                        src={property.images[0]}
                                        alt={property.title}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="flex items-center">
                                    <Bed className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <span>{property.bedrooms || '-'} Bedrooms</span>
                                </div>
                                <div className="flex items-center">
                                    <Bath className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <span>{property.bathrooms || '-'} Bathrooms</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-semibold">Description</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {property.description}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pricing & Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-sm text-muted-foreground">Monthly Rent</span>
                                <span className="font-bold">₦{property.price?.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-sm text-muted-foreground">Type</span>
                                <span>{property.type || 'N/A'}</span>
                            </div>

                            {isTenant && !isOwner && (
                                <div className="pt-4">
                                    {hasApplied ? (
                                        <div className="bg-muted p-4 rounded-lg text-center">
                                            <p className="font-medium text-primary">Application Submitted</p>
                                            <p className="text-xs text-muted-foreground mt-1">The landlord will review your request.</p>
                                        </div>
                                    ) : property.status === 'available' ? (
                                        <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button className="w-full">Apply Now</Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Apply for {property.title}</DialogTitle>
                                                    <DialogDescription>
                                                        Confirm your interest in renting this property.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <RentalApplicationForm
                                                    propertyId={property.id}
                                                    tenantId={user?.id || ""}
                                                    rentAmount={property.price}
                                                    onSuccess={handleApplySuccess}
                                                />
                                            </DialogContent>
                                        </Dialog>
                                    ) : (
                                        <Button className="w-full" disabled>Not Available</Button>
                                    )}
                                </div>
                            )}

                            {isOwner && (
                                <div className="pt-4">
                                    <Badge variant="outline" className="w-full justify-center py-2">
                                        You are the owner
                                    </Badge>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {isOwner && activeRental && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Current Tenant</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-4">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">{activeRental.tenant?.name || 'Unknown'}</p>
                                        <p className="text-sm text-muted-foreground">{activeRental.tenant?.email}</p>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <Badge variant={activeRental.status === 'approved' || activeRental.status === 'active' ? 'default' : 'outline'}>
                                        Rental Status: {activeRental.status}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
