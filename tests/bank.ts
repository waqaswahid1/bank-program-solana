import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Bank } from "../target/types/bank";
import { expect } from 'chai';

const BANK_ACCOUNT_SEED = "bank_account";

describe("bank", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.Bank as Program<Bank>;

  const bankCreator = anchor.web3.Keypair.generate();

  const bankName = "Meezan Bank";

  it("Create Bank", async () => {
    await airdrop(program.provider.connection, bankCreator.publicKey);

    const [bankPublickey] = getBankAddress(bankCreator.publicKey, program.programId);

    await program.methods.create(bankName).accounts({
      user: bankCreator.publicKey,
      bank: bankPublickey,
      systemProgram: anchor.web3.SystemProgram.programId
    }).signers([bankCreator]).rpc();

    let bankAccountData = await program.account.bankAccount.fetch(bankPublickey);
    expect(bankAccountData.name).to.eql(bankName)
    expect(bankAccountData.owner).to.eql(bankCreator.publicKey)
  });

  it("Deposit to Bank", async () => {
    const [bankPublickey] = getBankAddress(bankCreator.publicKey, program.programId);

    let depositAmount = new anchor.BN(500);
    await program.methods.deposit(depositAmount).accounts({
      user: bankCreator.publicKey,
      bank: bankPublickey,
    }).signers([bankCreator]).rpc();

    let bankAccountData = await program.account.bankAccount.fetch(bankPublickey);
    expect(bankAccountData.balance.toNumber()).to.eql(depositAmount.toNumber())
  });

  it("Withdraw from Bank", async () => {
    const [bankPublickey] = getBankAddress(bankCreator.publicKey, program.programId);

    let bankAccountDataBefore = await program.account.bankAccount.fetch(bankPublickey);

    let withdrawAmount = new anchor.BN(258);
    await program.methods.withdraw(withdrawAmount).accounts({
      user: bankCreator.publicKey,
      bank: bankPublickey,
    }).signers([bankCreator]).rpc();

    let bankAccountDataAfter = await program.account.bankAccount.fetch(bankPublickey);
    expect(bankAccountDataBefore.balance.toNumber() - withdrawAmount.toNumber()).to.eql(bankAccountDataAfter.balance.toNumber())
  });
});

async function airdrop(connection: any, address: any, amount = 1000000000) {
  await connection.confirmTransaction(await connection.requestAirdrop(address, amount), "confirmed");
}

function getBankAddress(bankCreator: anchor.web3.PublicKey, programID: anchor.web3.PublicKey) {
  return anchor.web3.PublicKey.findProgramAddressSync(
    [
      anchor.utils.bytes.utf8.encode(BANK_ACCOUNT_SEED),
      bankCreator.toBuffer()
    ], programID);
}
