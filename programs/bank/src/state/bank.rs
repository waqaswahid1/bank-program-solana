use anchor_lang::prelude::*;

#[derive(InitSpace)]
#[account]
pub struct BankAccount {
    #[max_len(50)]
    pub name: String,
    pub balance: u64,
    pub owner: Pubkey,
    pub bump: u8,
}
