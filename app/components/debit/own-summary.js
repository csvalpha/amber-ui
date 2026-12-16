import Component from '@glimmer/component';

function sum(values) {
  return values.reduce((total, value) => total + Number(value), 0);
}

// The current user's own numbers on the incasso page, see routes/debit/collections/index.js
export default class OwnSummary extends Component {
  get declarations() {
    return this.args.finances.declarations;
  }

  // Approved and partially paid: what Alpha still has to pay back
  get openDeclarations() {
    return this.declarations.filter((declaration) => declaration.isSettleable);
  }

  get openAmount() {
    return sum(
      this.openDeclarations.map((declaration) => declaration.openAmount)
    );
  }

  get pendingDeclarations() {
    return this.declarations.filter((declaration) => declaration.isPending);
  }

  get pendingAmount() {
    return sum(
      this.pendingDeclarations.map((declaration) => declaration.amount)
    );
  }

  // What was above the cap of a previous collection and is not collected yet. The carry-out lines
  // are negative (they move the amount out of that collection), so the outstanding amount is the opposite.
  get outstandingAmount() {
    const lines = this.args.finances.outstandingTransactions ?? [];
    // || 0 turns -0 into 0, which would otherwise show as € -0,00
    return -sum(lines.map((transaction) => transaction.amount)) || 0;
  }
}
