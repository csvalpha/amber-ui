import Controller from '@ember/controller';
import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

const YEARS_BACK = 5;
// Committee members get the declarations of the last months, like GroupDeclarationsZip::RECENT_MONTHS in amber-api
export const RECENT_MONTHS = 10;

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

  // Only the treasurer picks a fiscal year, committee members always get the last RECENT_MONTHS months
  recentMonths = RECENT_MONTHS;

  get canPickFiscalYear() {
    return this.abilities.can('show all declarations');
  }

  get fiscalYearOptions() {
    return Array.from({ length: YEARS_BACK + 1 }, (_, index) => {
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
    const url = `/groups/${this.selectedGroup.id}/declarations`;
    return this.canPickFiscalYear
      ? `${url}?fiscal_year=${this.selectedFiscalYear}`
      : url;
  }

  // Like the name amber-api gives it (the UI can not read Content-Disposition)
  get filenamePrefix() {
    if (this.canPickFiscalYear) {
      const year = this.selectedFiscalYear;
      return `${year}-${year + 1}`;
    }
    const { today } = this;
    const date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
    return `laatste-${RECENT_MONTHS}-maanden_${date}`;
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
    const prefix = this.filenamePrefix;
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
        `${prefix}_${name}_declaraties.zip`,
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
