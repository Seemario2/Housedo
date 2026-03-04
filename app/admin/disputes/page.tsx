"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    MessageSquare,
    AlertCircle,
    CheckCircle,
    Clock,
    User,
    MessageCircle,
    Search,
    ChevronRight,
    Scale
} from "lucide-react"
import { Input } from "@/components/ui/input"

export default function AdminDisputesPage() {
    const [searchTerm, setSearchTerm] = useState("")

    // Mock disputes as the table might not fully exist or be populated
    const disputes = [
        {
            id: "DSP-001",
            title: "Plumbing Repair Not Finished",
            party1: { name: "John Landlord", role: "landlord" },
            party2: { name: "Swift Plumbers", role: "provider" },
            created_at: new Date().toISOString(),
            status: "pending",
            priority: "high"
        },
        {
            id: "DSP-002",
            title: "Rent Payment Discrepancy",
            party1: { name: "Alice Tenant", role: "tenant" },
            party2: { name: "Global Properties", role: "landlord" },
            created_at: new Date(Date.now() - 86400000).toISOString(),
            status: "investigating",
            priority: "medium"
        }
    ]

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Disputes Center</h1>
                    <p className="text-muted-foreground">Moderate and resolve conflicts between platform users.</p>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search disputes..."
                        className="pl-10 rounded-xl bg-white dark:bg-gray-950 border-none shadow-sm focus:ring-2 ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-none shadow-sm bg-red-600 text-white">
                    <CardContent className="p-6">
                        <Scale className="h-6 w-6 mb-2 opacity-80" />
                        <div className="text-2xl font-bold">12 Active</div>
                        <div className="text-xs opacity-80">Unresolved Disputes</div>
                    </CardContent>
                </Card>
                {/* Other stats... */}
            </div>

            <Card className="border-none shadow-sm bg-white dark:bg-gray-950">
                <CardHeader>
                    <CardTitle>Conflict Queue</CardTitle>
                    <CardDescription>Review and arbitrate platform disputes.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {disputes.map((dispute) => (
                            <div key={dispute.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl group hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-blue-500/20">
                                <div className="flex gap-4">
                                    <div className="h-12 w-12 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                                        <AlertCircle className="h-6 w-6 text-red-500" />
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-gray-900 dark:text-gray-100">{dispute.title}</span>
                                            <Badge variant="outline" className="text-[10px] h-4 py-0 uppercase border-red-200 text-red-600 bg-red-50">{dispute.priority}</Badge>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                            <span className="flex items-center gap-1"><User className="h-3 w-3" /> {dispute.party1.name}</span>
                                            <span className="opacity-30">vs</span>
                                            <span className="flex items-center gap-1"><User className="h-3 w-3" /> {dispute.party2.name}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6 mt-4 md:mt-0">
                                    <div className="flex flex-col items-end">
                                        <Badge variant="secondary" className="bg-white dark:bg-gray-800 capitalize mb-1">{dispute.status}</Badge>
                                        <span className="text-[10px] text-muted-foreground">{new Date(dispute.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-white dark:hover:bg-gray-800">
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-6 border-t text-center">
                        <Button variant="outline" className="rounded-xl px-10">Load More Disputes</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
