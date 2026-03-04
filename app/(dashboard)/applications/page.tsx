"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { RoleGuard } from "@/components/role-guard"
import { LandlordApplicationsList } from "@/components/landlord/landlord-applications-list"
import { Loader2 } from "lucide-react"

export default function ApplicationsPage() {
    const [landlordId, setLandlordId] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const controller = new AbortController()
        const fetchUser = async (signal: AbortSignal) => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user && !signal.aborted) {
                setLandlordId(user.id)
            }
            if (!signal.aborted) {
                setLoading(false)
            }
        }
        fetchUser(controller.signal)
        return () => controller.abort()
    }, [])

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!landlordId) return <div>Please log in to view applications.</div>

    return (
        <RoleGuard allowedRoles={['landlord']}>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Rental Applications</h1>
                    <p className="text-muted-foreground">Review and manage incoming property applications from potential tenants.</p>
                </div>
                <LandlordApplicationsList landlordId={landlordId} />
            </div>
        </RoleGuard>
    )
}
