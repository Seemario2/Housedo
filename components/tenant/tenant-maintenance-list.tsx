
"use client"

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
import { Eye } from "lucide-react"

interface TenantMaintenanceListProps {
    requests: any[]
}

export function TenantMaintenanceList({ requests }: TenantMaintenanceListProps) {
    if (!requests || requests.length === 0) {
        return (
            <div className="text-center py-12 border rounded-lg bg-slate-50">
                <p className="text-muted-foreground">No maintenance requests found.</p>
            </div>
        )
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Status</TableHead>
                        <TableHead>Issue</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Date Reported</TableHead>
                        <TableHead className="hidden md:table-cell">Assigned Provider</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map((request) => (
                        <TableRow key={request.id}>
                            <TableCell>
                                <Badge variant={
                                    request.status === 'completed' ? 'default' :
                                        request.status === 'in_progress' ? 'secondary' :
                                            'outline'
                                } className="capitalize">
                                    {request.status.replace('_', ' ')}
                                </Badge>
                            </TableCell>
                            <TableCell className="font-medium">{request.title}</TableCell>
                            <TableCell className="capitalize">{request.category || 'General'}</TableCell>
                            <TableCell>{new Date(request.created_at).toLocaleDateString()}</TableCell>
                            <TableCell className="hidden md:table-cell">
                                {request.assignments?.[0]?.provider?.full_name || '-'}
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={`/dashboard/maintenance/${request.id}`}>
                                        <Eye className="h-4 w-4 mr-2" />
                                        View
                                    </Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
