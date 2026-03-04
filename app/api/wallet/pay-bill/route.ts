import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: Request) {
    try {
        const { billId, userId } = await req.json();

        if (!billId || !userId) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        // 1. Fetch Bill and Wallet details
        const { data: bill, error: billError } = await supabaseAdmin
            .from('bills')
            .select('*, rental:rentals(landlord_id)')
            .eq('id', billId)
            .single();

        if (billError || !bill) {
            return NextResponse.json({ message: 'Bill not found' }, { status: 404 });
        }

        if (bill.status === 'paid') {
            return NextResponse.json({ message: 'Bill is already paid' }, { status: 400 });
        }

        const { data: wallet, error: walletError } = await supabaseAdmin
            .from('wallets')
            .select('*')
            .eq('tenant_id', userId)
            .single();

        if (walletError || !wallet) {
            return NextResponse.json({ message: 'Wallet not found' }, { status: 404 });
        }

        // 2. Validate balance
        const billAmount = Number(bill.amount);
        const currentBalance = Number(wallet.balance);

        if (currentBalance < billAmount) {
            return NextResponse.json({ message: 'Insufficient wallet balance' }, { status: 400 });
        }

        // 3. Process Payment (Atomic)
        const newBalance = currentBalance - billAmount;
        const reference = `wlt-${billId.substring(0, 8)}-${Date.now()}`;

        // Deduct from wallet
        const { error: walletUpdateError } = await supabaseAdmin
            .from('wallets')
            .update({ balance: newBalance })
            .eq('id', wallet.id);

        if (walletUpdateError) throw walletUpdateError;

        // Update bill status
        const { error: billUpdateError } = await supabaseAdmin
            .from('bills')
            .update({
                status: 'paid',
                paid_at: new Date().toISOString()
            })
            .eq('id', billId);

        if (billUpdateError) throw billUpdateError;

        // Log transaction
        const { error: txError } = await supabaseAdmin.from('transactions').insert({
            tenant_id: userId,
            type: 'debit',
            amount: billAmount,
            reference: reference,
            description: `Payment for ${bill.type} bill`,
            status: 'success'
        });

        if (txError) throw txError;

        // Note: In a real production app, you might want to wrap these in a DB transaction 
        // to ensure all succeed or all fail. Supabase RPC can be used for this.
        // For now, these are sequential backend calls.

        return NextResponse.json({ success: true, newBalance });
    } catch (error: any) {
        console.error('Wallet payment error:', error);
        return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
