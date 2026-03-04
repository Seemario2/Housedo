"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    Search,
    Building,
    MapPin,
    User,
    Home,
    MoreVertical,
    ExternalLink,
    Ban,
    Trash2,
    Loader2,
    DollarSign,
    Users
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function AdminPropertiesPage() {
    const [properties, setProperties] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    const fetchProperties = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('properties')
                .select(`
                    *,
                    landlord:profiles (name, email),
                    rentals (
                        id,
                        status,
                        tenant:profiles (name)
                    )
                `)
                .order('created_at', { ascending: false })

            if (error) throw error
            setProperties(data || [])
        } catch (error) {
            console.error("Error fetching properties:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProperties()
    }, [])

    const filteredProperties = properties.filter(p =>
        p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.landlord?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Property Management</h1>
                    <p className="text-muted-foreground">Monitor all listings and occupancy status across the platform.</p>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search properties or addresses..."
                        className="pl-10 rounded-xl bg-white dark:bg-gray-950 border-none shadow-sm focus:ring-2 ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-20 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                    </div>
                ) : filteredProperties.length === 0 ? (
                    <div className="col-span-full py-10 text-center text-muted-foreground italic">
                        No properties found matching your search.
                    </div>
                ) : (
                    filteredProperties.map((property) => {
                        const activeRental = property.rentals?.find((r: any) => r.status === 'active')

                        return (
                            <Card key={property.id} className="border-none shadow-sm bg-white dark:bg-gray-950 overflow-hidden group">
                                <div className="aspect-video w-full bg-gray-100 dark:bg-gray-900 relative">
                                    {property.image_url ? (
                                        <img src={property.image_url} alt={property.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center w-full h-full text-gray-300">
                                            <Building className="h-10 w-10" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 right-3">
                                        <Badge className={cn(
                                            activeRental ? "bg-green-500" : "bg-blue-500"
                                        )}>
                                            {activeRental ? "Occupied" : "Vacant"}
                                        </Badge>
                                    </div>
                                </div>
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg leading-tight line-clamp-1">{property.title}</h3>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48 rounded-xl border-none shadow-xl">
                                                <DropdownMenuItem className="gap-2 cursor-pointer">
                                                    <ExternalLink className="h-4 w-4" /> View Listing
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="gap-2 cursor-pointer">
                                                    <User className="h-4 w-4" /> Owner Details
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="gap-2 cursor-pointer text-red-600 focus:text-red-600">
                                                    <Ban className="h-4 w-4" /> Suspend Listing
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="h-3 w-3" />
                                            <span className="line-clamp-1">{property.address}</span>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t">
                                            <div className="flex items-center gap-2">
                                                <div className="h-6 w-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                                    <User className="h-3 w-3 text-gray-500" />
                                                </div>
                                                <span className="text-xs font-medium">{property.landlord?.name}</span>
                                            </div>
                                            <div className="font-bold text-blue-600">
                                                ₦{property.price?.toLocaleString()}
                                            </div>
                                        </div>

                                        {activeRental && (
                                            <div className="bg-green-50 dark:bg-green-900/10 p-2 rounded-lg flex items-center gap-2">
                                                <Users className="h-3 w-3 text-green-600" />
                                                <span className="text-[10px] text-green-700 font-medium">Tenant: {activeRental.tenant?.name}</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    )
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ')
}
