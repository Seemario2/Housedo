
"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { MaintenanceSummaryCards } from "@/components/maintenance/maintenance-summary-cards"
import { MaintenanceRequestTable } from "@/components/maintenance/maintenance-request-table"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import Link from "next/link"

export default function MaintenanceDashboard() {
    const [requests, setRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchRequests = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Ideally fetch only for this landlord's properties
            // We need to join with properties table to filter by landlord_id
            const { data, error } = await supabase
                .from('maintenance_requests')
                .select(`
                    *,
                    property:properties!inner (
                        title,
                        landlord_id
                    ),
                    tenant:profiles (
                        name
                    )
                `)
                .eq('property.landlord_id', user.id)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching requests:', error)
            } else {
                setRequests(data || [])
            }
            setLoading(false)
        }

        fetchRequests()
    }, [])

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Maintenance Dashboard</h2>
                <div className="flex items-center space-x-2">
                    <Button asChild>
                        <Link href="/dashboard/maintenance/new">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Log Request
                        </Link>
                    </Button>
                </div>
            </div>

            <MaintenanceSummaryCards requests={requests} />

            <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
                <MaintenanceRequestTable data={requests} />
            </div>
        </div>
    )
}
