'use server'

import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function addBankAccount(formData: FormData) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: "You must be logged in to add a bank account." }
    }

    const bankName = formData.get("bankName") as string
    const bankCode = formData.get("bankCode") as string
    const accountNumber = formData.get("accountNumber") as string
    const accountName = formData.get("accountName") as string

    if (!bankName || !bankCode || !accountNumber || !accountName) {
        return { error: "All fields are required." }
    }

    if (accountNumber.length !== 10) {
        return { error: "Account number must be 10 digits." }
    }

    // Insert into database
    const { error } = await supabase.from("bank_accounts").insert({
        landlord_id: user.id,
        bank_name: bankName,
        bank_code: bankCode,
        account_number: accountNumber,
        account_name: accountName,
        is_primary: false,
    })

    if (error) {
        console.error("Error adding bank account:", error)
        return { error: "Failed to add bank account." }
    }

    return { success: true }
}

export async function getBankAccounts() {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: "User not authenticated" }
    }

    const { data, error } = await supabase
        .from("bank_accounts")
        .select("*")
        .eq("landlord_id", user.id)
        .order("created_at", { ascending: false })

    if (error) {
        console.error("Error fetching bank accounts:", error)
        return { error: "Failed to fetch bank accounts" }
    }

    return { data }
}

export async function deleteBankAccount(id: string) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: "User not authenticated" }
    }

    const { error } = await supabase
        .from("bank_accounts")
        .delete()
        .eq("id", id)
        .eq("landlord_id", user.id)

    if (error) {
        console.error("Error deleting bank account:", error)
        return { error: "Failed to delete bank account" }
    }

    return { success: true }
}

export async function getProfile() {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    const { data, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single()

    if (error) {
        console.error("Error fetching profile:", error)
        return null
    }

    return data
}

export async function requestWithdrawal(amount: number, bankAccountId: string) {
    const cookieStore = await cookies()

    if (amount <= 0) {
        return { error: "Withdrawal amount must be greater than 0." }
    }

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: "You must be logged in to request a withdrawal." }
    }

    // Check balance (Mock for now, should verify available funds)
    // Assuming balance check passed on client or will be checked by trigger/backend logic

    const { error } = await supabase
        .from("withdrawals")
        .insert({
            landlord_id: user.id,
            amount: amount,
            bank_account_id: bankAccountId,
            status: 'pending',
            reference: `WD-${Math.random().toString(36).substring(2, 9).toUpperCase()}` // Simple mock ref
        })

    if (error) {
        console.error("Error requesting withdrawal:", error)
        return { error: "Failed to submit withdrawal request." }
    }

    return { success: true }
}
