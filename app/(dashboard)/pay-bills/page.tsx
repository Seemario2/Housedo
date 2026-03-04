"use client"

import { useEffect, useState } from "react"
import { TenantBillsTable } from "@/components/tenant/bills-table"
import { BillsSummaryCards } from "@/components/tenant/bills-summary-cards"
import { PaymentHistoryTable } from "@/components/tenant/payment-history-table"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Bill, PaymentTransaction } from "@/types"

export default function PayBillsPage() {
    const [summaryStats, setSummaryStats] = useState({
        totalOutstanding: 0,
        nextDueDate: null as string | null,
        walletBalance: 0,
        overdueCount: 0
    })
    const [transactions, setTransactions] = useState<PaymentTransaction[]>([])

    useEffect(() => {
        fetchPageData()
    }, [])

    const fetchPageData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // 1. Fetch Bills for Summary
        const { data: bills } = await supabase
            .from('bills')
            .select('*')
            .order('due_date', { ascending: true })

        if (bills) {
            const typedBills = bills as any as Bill[]
            // We consider anything not fully paid or processing as unpaid for the outstanding total
            const unpaid = typedBills.filter(b => b.status !== 'paid' && b.status !== 'processing')
            const overdue = typedBills.filter(b => b.status === 'overdue')
            const totalOutstanding = unpaid.reduce((sum, b) => sum + (Number(b.amount) - Number(b.amount_paid || 0)), 0)
            const nextDue = unpaid.length > 0 ? unpaid[0].due_date : null

            setSummaryStats(prev => ({
                ...prev,
                totalOutstanding,
                nextDueDate: nextDue,
                overdueCount: overdue.length
            }))
        }

        // 2. Fetch Wallet
        const { data: wallet } = await supabase.from('wallets').select('balance').eq('tenant_id', user.id).single()
        if (wallet) {
            setSummaryStats(prev => ({ ...prev, walletBalance: wallet.balance }))
        }

        // 3. Fetch Transactions
        // Note: We might need to join with bills to filter by tenant if RLS strictness allows
        // Assuming RLS allows us to just query payments/transactions linked to user
        const { data: txs } = await supabase
            .from('payments') // or transactions if consolidated
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10)

        if (txs) setTransactions(txs as any)
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground group">
                    <Link href="/dashboard" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>
                    <span>/</span>
                    <span>Payments</span>
                    <span>/</span>
                    <span className="text-foreground font-medium">Pay Bills</span>
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Pay Bills</h1>
                    <p className="text-muted-foreground mt-1">View and settle your rent, utilities, and property-related charges.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <BillsSummaryCards
                totalOutstanding={summaryStats.totalOutstanding}
                nextDueDate={summaryStats.nextDueDate}
                walletBalance={summaryStats.walletBalance}
                overdueCount={summaryStats.overdueCount}
            />

            {/* Main Content Area */}
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight mb-4">Outstanding Bills</h2>
                    <TenantBillsTable />
                </div>

                <div>
                    <h2 className="text-xl font-semibold tracking-tight mb-4">Payment History</h2>
                    <PaymentHistoryTable transactions={transactions} />
                </div>
            </div>
        </div>
    )
}
