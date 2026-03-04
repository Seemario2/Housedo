
"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { TenantMaintenanceList } from "@/components/tenant/tenant-maintenance-list"
import { TenantMaintenanceRequestForm } from "@/components/tenant/tenant-maintenance-request-form"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { PlusCircle } from "lucide-react"

export default function TenantMaintenancePage() {
    const [requests, setRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)

    const fetchRequests = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
            .from('maintenance_requests')
            .select(`
                *,
                assignments:repair_assignments (
                    provider:service_providers (
                        full_name
                    )
                )
            `)
            .eq('tenant_id', user.id)
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching requests:', error)
        } else {
            setRequests(data || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchRequests()
    }, [])

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Maintenance</h2>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Report Issue
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle>Report a Maintenance Issue</DialogTitle>
                            <DialogDescription>
                                Accurately describe the issue to help us resolve it quickly.
                            </DialogDescription>
                        </DialogHeader>
                        <TenantMaintenanceRequestForm onSuccess={() => {
                            setOpen(false)
                            fetchRequests()
                        }} />
                    </DialogContent>
                </Dialog>
            </div>

            <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
                <TenantMaintenanceList requests={requests} />
            </div>
        </div>
    )
}
