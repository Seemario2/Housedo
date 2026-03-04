"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { RoleGuard } from "@/components/role-guard"
import { PropertyTable } from "@/components/landlord/property-table"
import { Button } from "@/components/ui/button"

export default function PropertiesPage() {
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

    if (loading) return <div>Loading...</div>
    if (!landlordId) return <div>Please log in to view properties.</div>

    return (
        <RoleGuard allowedRoles={['landlord']}>
            <div className="flex-1 space-y-4 p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
                    <div className="flex items-center space-x-2">
                        <Button asChild>
                            <Link href="/properties/new">Add Property</Link>
                        </Button>
                    </div>
                </div>
                <PropertyTable landlordId={landlordId} />
            </div>
        </RoleGuard>
    )
}
