
"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye, MapPin } from "lucide-react"

export default function ProviderJobsPage() {
    const [jobs, setJobs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchJobs = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // 1. Get provider ID from user ID
            const { data: providerData } = await supabase
                .from('service_providers')
                .select('id')
                .eq('user_id', user.id)
                .single()

            if (!providerData) {
                setLoading(false)
                return
            }

            // 2. Fetch assigned jobs
            const { data, error } = await supabase
                .from('repair_assignments')
                .select(`
                    *,
                    request:maintenance_requests (
                        *,
                        property:properties (
                            title,
                            address,
                            location
                        )
                    )
                `)
                .eq('provider_id', providerData.id)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching jobs:', error)
            } else {
                setJobs(data || [])
            }
            setLoading(false)
        }

        fetchJobs()
    }, [])

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Assigned Jobs</h2>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Status</TableHead>
                            <TableHead>Property</TableHead>
                            <TableHead>Issue</TableHead>
                            <TableHead>Date Assigned</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {jobs.map((job) => {
                            const request = job.request
                            return (
                                <TableRow key={job.id}>
                                    <TableCell>
                                        <Badge variant={
                                            request.status === 'completed' ? 'default' :
                                                request.status === 'in_progress' ? 'secondary' :
                                                    'outline'
                                        } className="capitalize">
                                            {request.status.replace('_', ' ')}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{request.property?.title}</div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />
                                            {request.property?.address}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">{request.title}</TableCell>
                                    <TableCell>{new Date(job.created_at).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/provider/jobs/${request.id}`}>
                                                <Eye className="h-4 w-4 mr-2" />
                                                View
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                        {!loading && jobs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No active jobs assigned.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
