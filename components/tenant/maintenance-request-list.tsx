"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MaintenanceRequest } from "@/types/maintenance"
import { Loader2, MessageSquare } from "lucide-react"

interface MaintenanceRequestListProps {
    tenantId: string
    refreshKey?: number // Used to trigger refresh
}

export function MaintenanceRequestList({ tenantId, refreshKey }: MaintenanceRequestListProps) {
    const [requests, setRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchRequests = async () => {
            setLoading(true)
            const { data, error } = await supabase
                .from('maintenance_requests')
                .select(`
                    *, 
                    rental:rentals(id),
                    assignments:repair_assignments(
                        status,
                        provider:service_providers(full_name, phone, category)
                    )
                `)
                .eq('tenant_id', tenantId)
                .order('created_at', { ascending: false })

            if (error) {
                console.error("Error fetching maintenance requests:", error)
                console.error("Error details:", JSON.stringify(error, null, 2))
            } else {
                setRequests(data || [])
            }
            setLoading(false)
        }

        fetchRequests()
    }, [tenantId, refreshKey])

    if (loading) return <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin" /></div>

    if (requests.length === 0) {
        return (
            <div className="text-center p-8 border border-dashed rounded-lg text-muted-foreground">
                No maintenance requests found.
            </div>
        )
    }

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'completed': return 'default'
            case 'in_progress': return 'secondary'
            case 'cancelled': return 'destructive'
            default: return 'outline'
        }
    }

    return (
        <div className="space-y-4">
            {requests.map((request) => (
                <Card key={request.id}>
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-base">{request.title}</CardTitle>
                                <CardDescription className="text-xs">
                                    {new Date(request.created_at).toLocaleDateString()}
                                </CardDescription>
                            </div>
                            <Badge variant={getStatusVariant(request.status) as any}>
                                {request.status.replace('_', ' ')}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm">{request.description}</p>

                        {/* Display Assigned Provider Info */}
                        {request.assignments && request.assignments.length > 0 && request.assignments[0].provider && (
                            <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-md text-sm">
                                <h4 className="font-semibold text-blue-800 mb-1 text-xs uppercase tracking-wider">Assigned Professional</h4>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div>
                                        <p className="font-medium text-gray-900">{request.assignments[0].provider.full_name}</p>
                                        <p className="text-gray-500 text-xs">{request.assignments[0].provider.category}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="bg-white">
                                            {request.assignments[0].status.replace('_', ' ')}
                                        </Badge>
                                        {request.assignments[0].provider.phone && (
                                            <a href={`tel:${request.assignments[0].provider.phone}`} className="text-blue-600 hover:underline text-xs bg-white border px-2 py-1 rounded">
                                                Call: {request.assignments[0].provider.phone}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between items-center">
                            <div className="text-xs text-muted-foreground">
                                Priority: <span className="capitalize font-medium">{request.priority}</span>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/dashboard?tab=Chat&rentalId=${request.rental_id}`}>
                                    <MessageSquare className="mr-2 h-4 w-4" />
                                    Message Landlord
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
