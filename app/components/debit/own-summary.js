import Component from '@glimmer/component';

function sum(values) {
  return values.reduce((total, value) => total + Number(value), 0);
}

function countLabel(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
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

  get openDeclarationsLabel() {
    return countLabel(
      this.openDeclarations.length,
      'goedgekeurde declaratie',
      'goedgekeurde declaraties'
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

  get pendingDeclarationsLabel() {
    return countLabel(
      this.pendingDeclarations.length,
      'declaratie',
      'declaraties'
    );
  }

  // What was above the cap of a previous collection and is not collected yet
  get outstandingAmount() {
    return this.args.finances.outstandingAmount ?? 0;
  }
}
