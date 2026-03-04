"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, MapPin, Calendar, DollarSign, Home, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default function MyPropertyPage() {
    const [user, setUser] = useState<any>(null)
    const [rentals, setRentals] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const controller = new AbortController()
        const fetchPropertyData = async (signal: AbortSignal) => {
            setLoading(true)
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (user && !signal.aborted) {
                    setUser(user)
                    const { data } = await supabase
                        .from('rentals')
                        .select('*, property:properties(*)')
                        .eq('tenant_id', user.id)
                        .abortSignal(signal)

                    if (!signal.aborted) {
                        setRentals(data || [])
                    }
                }
            } catch (error) {
                if (!signal.aborted) {
                    console.error("Error fetching property data:", error)
                }
            } finally {
                if (!signal.aborted) {
                    setLoading(false)
                }
            }
        }
        fetchPropertyData(controller.signal)
        return () => controller.abort()
    }, [])

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground group">
                    <Link href="/dashboard" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">My Property</h1>
                <p className="text-muted-foreground">Manage your current rental property and lease details.</p>
            </div>

            {rentals.length === 0 ? (
                <Card className="border-dashed border-2 bg-gray-50/50 dark:bg-gray-950/50">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                            <Home className="h-6 w-6 text-gray-400" />
                        </div>
                        <h2 className="text-xl font-semibold mb-2">No Active Rentals</h2>
                        <p className="text-muted-foreground text-center max-w-sm mb-6">
                            You don&apos;t have any active rental properties or pending applications at the moment.
                        </p>
                        <Link href="/listings">
                            <Button className="bg-blue-600 hover:bg-blue-700">Browse Available Properties</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6">
                    {rentals.map((rental) => (
                        <Card key={rental.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row">
                                <div className="md:w-1/3 h-48 md:h-auto overflow-hidden bg-gray-200">
                                    {rental.property.image_url ? (
                                        <img
                                            src={rental.property.image_url}
                                            alt={rental.property.title}
                                            className="h-full w-full object-cover transition-transform hover:scale-105"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center">
                                            <Home className="h-12 w-12 text-gray-300" />
                                        </div>
                                    )}
                                </div>
                                <div className="md:w-2/3 p-6 flex flex-col justify-between bg-white dark:bg-gray-950">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{rental.property.title}</h2>
                                            <Badge variant={
                                                rental.status === 'approved' || rental.status === 'active' ? 'default' :
                                                    rental.status === 'pending' ? 'secondary' : 'destructive'
                                            } className="capitalize">
                                                {rental.status}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center text-muted-foreground mb-4">
                                            <MapPin className="h-4 w-4 mr-1 text-blue-600" />
                                            {rental.property.address}, {rental.property.city}
                                        </div>

                                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 py-4 border-t border-b border-gray-100 dark:border-gray-800 my-4">
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Monthly Rent</p>
                                                <p className="text-lg font-bold text-blue-600 dark:text-blue-400 flex items-center">
                                                    <DollarSign className="h-4 w-4" />
                                                    {rental.property.price?.toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Lease Start</p>
                                                <p className="text-sm font-medium flex items-center">
                                                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                                    {rental.rent_start_date ? new Date(rental.rent_start_date).toLocaleDateString() : 'Not Set'}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Payment Status</p>
                                                <div className="text-sm font-medium flex items-center">
                                                    <div className="h-2 w-2 rounded-full bg-green-500 mr-2" />
                                                    Up to Date
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3 mt-4">
                                        <Link href={`/properties/${rental.property.id}`}>
                                            <Button variant="outline" size="sm">Property Details</Button>
                                        </Link>
                                        <Link href="/requests">
                                            <Button variant="outline" size="sm">Report Issue</Button>
                                        </Link>
                                        <Link href="/pay-bills">
                                            <Button className="bg-blue-600 hover:bg-blue-700 font-semibold" size="sm">
                                                Pay Now
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
