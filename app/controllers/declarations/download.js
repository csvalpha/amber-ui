import Controller from '@ember/controller';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

const YEARS_BACK = 5;
// A committee closes its previous year after it ended, like FiscalYear::RECENT_MONTHS in amber-api
const RECENT_MONTHS = 10;

// The fiscal year runs from 1 August to 31 July, 2025 is 2025-2026
export function fiscalYearOf(date) {
  return date.getMonth() >= 7 ? date.getFullYear() : date.getFullYear() - 1;
}

export default class DeclarationsDownloadController extends Controller {
  @service abilities;
  @service fetch;
  @service fileSaver;

  // Before selectedFiscalYear, which is based on it
  today = new Date();

  @tracked selectedFiscalYear = this.defaultFiscalYear;
  // Until the user picks one, the first committee
  @tracked selectedGroupId = null;
  @tracked isDownloading = false;
  @tracked downloadFailed = false;

  get currentFiscalYear() {
    return fiscalYearOf(this.today);
  }

  // Until November the final calculation is usually still about the previous year
  get defaultFiscalYear() {
    const lateInYear = this.today.getMonth() >= 7 && this.today.getMonth() < 10;
    return lateInYear ? this.currentFiscalYear - 1 : this.currentFiscalYear;
  }

  // The treasurer can download older years, a committee only the years that ran in the last 10 months
  get oldestFiscalYear() {
    if (this.abilities.can('show all declarations')) {
      return this.currentFiscalYear - YEARS_BACK;
    }
    const { today } = this;
    return fiscalYearOf(
      new Date(
        today.getFullYear(),
        today.getMonth() - RECENT_MONTHS,
        today.getDate()
      )
    );
  }

  get fiscalYearOptions() {
    const length = this.currentFiscalYear - this.oldestFiscalYear + 1;
    return Array.from({ length }, (_, index) => {
      const year = this.currentFiscalYear - index;
      return { value: year, label: `${year}-${year + 1}` };
    });
  }

  get selectedGroup() {
    return (
      this.model.find((group) => group.id === this.selectedGroupId) ??
      this.model[0]
    );
  }

  get downloadUrl() {
    return `/groups/${this.selectedGroup.id}/declarations?fiscal_year=${this.selectedFiscalYear}`;
  }

  @action
  setGroup(event) {
    this.selectedGroupId = event.target.value;
  }

  @action
  setFiscalYear(event) {
    this.selectedFiscalYear = Number(event.target.value);
  }

  @action
  async download() {
    // The year can be changed while the download is pending
    const year = this.selectedFiscalYear;
    const { name } = this.selectedGroup;
    const url = this.downloadUrl;
    this.isDownloading = true;
    this.downloadFailed = false;
    try {
      const response = await this.fetch.fetch(url);
      if (!response.ok) {
        throw new Error(`Download failed with ${response.status}`);
      }
      const blob = await response.blob();
      this.fileSaver.saveFileAs(
        `${year}-${year + 1}_${name}_declaraties.zip`,
        blob,
        'application/zip'
      );
    } catch {
      this.downloadFailed = true;
    } finally {
      this.isDownloading = false;
    }
  }
}
