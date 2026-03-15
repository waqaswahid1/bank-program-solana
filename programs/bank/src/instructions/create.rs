use anchor_lang::prelude::*;

use crate::{BankAccount, BANK_ACCOUNT_SEED};

pub fn _create(ctx: Context<Create>, name: String) -> Result<()> {
    let bank = &mut ctx.accounts.bank;
    bank.name = name;
    bank.balance = 0;
    bank.owner = *ctx.accounts.user.key;
    bank.bump = ctx.bumps.bank;
    Ok(())
}

#[derive(Accounts)]
pub struct Create<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        init,
        payer = user,
        space = BankAccount::DISCRIMINATOR.len() + BankAccount::INIT_SPACE,
        seeds = [BANK_ACCOUNT_SEED.as_bytes(), user.key().as_ref()],
        bump
    )]
    pub bank: Account<'info, BankAccount>,

    pub system_program: Program<'info, System>,
}
