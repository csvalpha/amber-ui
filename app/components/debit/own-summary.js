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

  get openCollection() {
    return this.args.finances.openCollection;
  }

  // What is charged on the open collection, before declarations and the cap
  get chargedAmount() {
    const id = this.openCollection?.id;
    return sum(
      this.args.finances.transactions
        .filter(
          (transaction) => transaction.belongsTo('collection').id() === id
        )
        .map((transaction) => transaction.amount)
    );
  }

  // Declarations that will be settled on the open collection. The treasurer gets everyone's credits
  get creditedAmount() {
    const credits = this.openCollection?.pendingDeclarationCredits ?? [];
    return sum(
      credits
        .filter(
          (credit) => String(credit.user_id) === this.args.finances.userId
        )
        .map((credit) => credit.amount)
    );
  }
}
