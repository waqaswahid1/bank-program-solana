use crate::{error::BankError, BankAccount};
use anchor_lang::prelude::*;

pub fn _withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
    let bank = &mut ctx.accounts.bank;
    let user = &ctx.accounts.user;

    if bank.owner != user.key() {
        return Err(BankError::OwnerMismatch.into());
    }

    let rent = Rent::get()?.minimum_balance(bank.to_account_info().data_len());

    if **bank.to_account_info().lamports.borrow() - rent < amount {
        return Err(BankError::InsufficientFunds.into());
    }

    **bank.to_account_info().try_borrow_mut_lamports()? -= amount;
    **user.to_account_info().try_borrow_mut_lamports()? += amount;

    bank.balance -= amount;

    Ok(())
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub bank: Account<'info, BankAccount>,

    #[account(mut)]
    pub user: Signer<'info>,
}
