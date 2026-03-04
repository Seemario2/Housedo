"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { RoleGuard } from "@/components/role-guard"
import { LandlordMaintenanceList } from "@/components/landlord/landlord-maintenance-list"
import { Loader2 } from "lucide-react"

export default function MaintenancePage() {
    const [landlordId, setLandlordId] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setLandlordId(user.id)
            }
            setLoading(false)
        }
        fetchUser()
    }, [])

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!landlordId) return <div>Please log in to view maintenance requests.</div>

    return (
        <RoleGuard allowedRoles={['landlord']}>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Maintenance Requests</h1>
                    <p className="text-muted-foreground">Track and manage repair requests across your property portfolio.</p>
                </div>
                <LandlordMaintenanceList landlordId={landlordId} />
            </div>
        </RoleGuard>
    )
}
