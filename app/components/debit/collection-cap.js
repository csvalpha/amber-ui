import Component from '@glimmer/component';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

// Lets the treasurer set what a member pays at most on a collection, and suggests the highest cap
// that fits in a number of SEPA files (Alpha may only upload a limited number per half year)
export default class CollectionCap extends Component {
  @service fetch;
  @service flashNotice;

  // What the treasurer typed (or the suggestion), until then the values from the collection
  @tracked capInput = null;
  @tracked filesInput = null;
  @tracked suggestion = null;
  @tracked errors = null;
  @tracked isBusy = false;

  get cap() {
    return this.capInput ?? this.args.collection.maxUserAmount;
  }

  // One file fewer than now by default, that is what the suggestion is for
  get files() {
    return (
      this.filesInput ??
      Math.max(1, (this.args.collection.sepaFileCount ?? 1) - 1)
    );
  }

  @action
  setCap(event) {
    this.capInput = event.target.value;
  }

  @action
  setFiles(event) {
    this.filesInput = event.target.value;
  }

  @action
  async suggest() {
    this.isBusy = true;
    this.errors = null;
    try {
      const response = await this.fetch.fetch(
        `/debit/collections/${this.args.collection.id}/suggested_cap?files=${this.files}`
      );
      const json = await response.json();
      if (!response.ok) {
        this.errors = (json.errors ?? []).map((error) => error.title);
        return;
      }
      this.suggestion = {
        cap: Number(json.cap),
        cappedTotal: Number(json.capped_total),
        carryOverTotal: Number(json.carry_over_total),
        sepaFileCount: json.sepa_file_count,
      };
      this.capInput = this.suggestion.cap;
    } catch {
      this.errors = ['Er ging iets mis'];
    } finally {
      this.isBusy = false;
    }
  }

  @action
  async save() {
    const { collection } = this.args;
    this.isBusy = true;
    this.errors = null;
    collection.maxUserAmount = Number(this.cap);
    try {
      // The response has the totals for the new cap
      await collection.save();
      this.capInput = null;
      this.suggestion = null;
      this.flashNotice.sendSuccess('Plafond opgeslagen');
    } catch {
      const messages = collection.errors
        .errorsFor('maxUserAmount')
        .map((error) => error.message);
      this.errors = messages.length ? messages : ['Er ging iets mis'];
      collection.rollbackAttributes();
    } finally {
      this.isBusy = false;
    }
  }
}
